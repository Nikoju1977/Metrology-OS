#!/usr/bin/env python3
"""Envoi SMTP local d'un export frais, jamais de données via un dépôt public."""
import argparse
import datetime as dt
import json
import os
import smtplib
import ssl
from email.message import EmailMessage
from pathlib import Path

def build_report(data, today):
    if data.get("schema") != "metrology-enterprise-v1":
        raise ValueError("Format inconnu")
    if data["indicators"]["today"] != today.isoformat():
        raise ValueError("Export périmé : produire un nouvel export aujourd'hui")
    assets, reg = data["assets"], data["registry"]
    if reg["version"] != 1:
        raise ValueError("Version de registre inconnue")
    overdue, upcoming, unknown = [], [], []
    for a in assets:
        try:
            due = dt.date.fromisoformat(a["due"])
        except (ValueError, KeyError, TypeError):
            unknown.append(a["id"])
            continue
        days = (due - today).days
        item = f'{a["id"]} — {a["name"]} — {due}'
        if days < 0:
            overdue.append(item)
        elif days <= 30:
            upcoming.append(item)
    costs = reg["costs"]
    if any(type(c["amount"]) is not int or c["amount"] < 0 for c in costs):
        raise ValueError("Montant invalide")
    month = sum(c["amount"] for c in costs if c["date"][:7] == today.isoformat()[:7])
    year = sum(c["amount"] for c in costs if c["date"][:4] == today.isoformat()[:4])
    last = {}
    for e in reg["events"]:
        if e["kind"] in ("out", "in"):
            last[e["assetId"]] = e
    late = [f'{e["assetId"]} — {e["end"]}' for e in last.values()
            if e["kind"] == "out" and dt.date.fromisoformat(e["end"]) < today]
    pending = sum(r["status"] == "pending" for r in reg["reports"])
    def group(title, rows):
        return f"{title} ({len(rows)})\n" + ("\n".join(rows) or "Aucun")
    return "\n\n".join([f"Indicateurs Metrology OS — {today} (export local, prototype)",
        group("Échéances dépassées", overdue), group("À réaliser dans les 30 jours", upcoming),
        group("Échéance inconnue", unknown), group("Retours en retard", late),
        f"Rapports à revoir : {pending}\nDépenses mois : {month/100:.2f} EUR\nDépenses année : {year/100:.2f} EUR"])

def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("snapshot", type=Path)
    parser.add_argument("--send", action="store_true", help="Envoie via SMTP SSL configuré par variables d'environnement")
    args = parser.parse_args()
    body = build_report(json.loads(args.snapshot.read_text(encoding="utf-8")), dt.date.today())
    if not args.send:
        print(body)
        return
    msg = EmailMessage()
    msg["From"] = os.environ["METRO_SMTP_FROM"]
    msg["To"] = os.environ["METRO_SMTP_TO"]
    msg["Subject"] = f"Metrology OS — indicateurs du {dt.date.today()}"
    msg.set_content(body)
    with smtplib.SMTP_SSL(os.environ["METRO_SMTP_HOST"], int(os.environ.get("METRO_SMTP_PORT", "465")),
                          context=ssl.create_default_context(), timeout=20) as smtp:
        smtp.login(os.environ["METRO_SMTP_USER"], os.environ["METRO_SMTP_PASSWORD"])
        smtp.send_message(msg)

if __name__ == "__main__":
    main()
