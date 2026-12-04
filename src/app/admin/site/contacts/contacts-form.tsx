"use client";

import { useState, useTransition, type HTMLAttributes } from "react";
import type { Contacts } from "@/lib/site";
import { saveContacts } from "../../site-actions";
import { t } from "../../strings";
import { Card, SaveBar, textField, useUnsavedWarning, type Notice } from "../parts";

/** Prices stay text while typing, so the box can be emptied. */
type Draft = Omit<Contacts, "transferOneWay" | "transferRoundTrip"> & { transferOneWay: string; transferRoundTrip: string };

const draftOf = (c: Contacts): Draft => ({
  phone: c.phone ?? "",
  email: c.email ?? "",
  whatsapp: c.whatsapp ?? "",
  telegram: c.telegram ?? "",
  instagram: c.instagram ?? "",
  facebook: c.facebook ?? "",
  transferOneWay: String(c.transferOneWay ?? ""),
  transferRoundTrip: String(c.transferRoundTrip ?? ""),
});

const formOf = (d: Draft): Contacts => ({
  ...d,
  // An empty price goes up as "not a number", which the server answers with a clear message.
  transferOneWay: d.transferOneWay === "" ? NaN : Number(d.transferOneWay),
  transferRoundTrip: d.transferRoundTrip === "" ? NaN : Number(d.transferRoundTrip),
});

export function ContactsForm({ contacts }: { contacts: Contacts }) {
  const fresh = JSON.stringify(draftOf(contacts));
  const [source, setSource] = useState(fresh);
  const [draft, setDraft] = useState<Draft>(() => draftOf(contacts));
  const [saved, setSaved] = useState(fresh);
  const [notice, setNotice] = useState<Notice>(null);
  const [saving, startSave] = useTransition();

  const dirty = JSON.stringify(draft) !== saved;
  useUnsavedWarning(dirty);

  // After a save the server sends back what it stored (e.g. "@name" becomes "name"): show that.
  if (fresh !== source && !dirty) {
    setSource(fresh);
    setSaved(fresh);
    setDraft(draftOf(contacts));
  }

  const set = (key: keyof Draft, value: string) => {
    setNotice(null);
    setDraft((d) => ({ ...d, [key]: value }));
  };

  function save() {
    const snapshot = JSON.stringify(draft);
    startSave(async () => {
      const result = await saveContacts(formOf(draft));
      if (result.ok) {
        setSaved(snapshot);
        setNotice({ ok: true, text: t.edit.saved });
      } else {
        setNotice({ ok: false, text: result.error });
      }
    });
  }

  const input = (
    key: keyof Draft,
    label: string,
    props: { help?: string; type?: string; inputMode?: HTMLAttributes<HTMLInputElement>["inputMode"]; autoComplete?: string; prefix?: string; digits?: boolean; maxLength?: number } = {},
  ) => (
    <label className="block">
      <span className="mb-1.5 block text-sm font-semibold">{label}</span>
      <span className="relative block">
        {props.prefix && <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted">{props.prefix}</span>}
        <input
          type={props.type ?? "text"}
          inputMode={props.inputMode}
          autoComplete={props.autoComplete ?? "off"}
          autoCapitalize="off"
          autoCorrect="off"
          spellCheck={false}
          maxLength={props.maxLength}
          value={draft[key]}
          onChange={(e) => set(key, props.digits ? e.target.value.replace(/\D/g, "") : e.target.value)}
          className={`${textField} h-12 ${props.digits ? "tabular-nums" : ""} ${props.prefix ? "pl-9" : ""}`}
        />
      </span>
      {props.help && <span className="mt-1 block text-xs leading-relaxed text-muted">{props.help}</span>}
    </label>
  );

  return (
    <div className="mt-6 space-y-5">
      <Card title={t.contacts.main}>
        <div className="space-y-4">
          {input("phone", t.contacts.phone, { help: t.contacts.phoneHelp, type: "tel", inputMode: "tel", maxLength: 40 })}
          {input("email", t.contacts.email, { type: "email", inputMode: "email", maxLength: 120 })}
          {input("whatsapp", t.contacts.whatsapp, { help: t.contacts.whatsappHelp, inputMode: "numeric", digits: true, maxLength: 30 })}
        </div>
      </Card>

      <Card title={t.contacts.socials} help={t.contacts.socialsHelp}>
        <div className="space-y-4">
          {input("telegram", t.contacts.telegram, { prefix: "@", maxLength: 60 })}
          {input("instagram", t.contacts.instagram, { prefix: "@", maxLength: 60 })}
          {input("facebook", t.contacts.facebook, { prefix: "@", maxLength: 60 })}
        </div>
      </Card>

      <Card title={t.contacts.transfer} help={t.contacts.transferHelp}>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {input("transferOneWay", t.contacts.oneWay, { prefix: "$", inputMode: "numeric", digits: true, maxLength: 5 })}
          {input("transferRoundTrip", t.contacts.roundTrip, { prefix: "$", inputMode: "numeric", digits: true, maxLength: 5 })}
        </div>
      </Card>

      <SaveBar dirty={dirty} saving={saving} notice={notice} onSave={save} />
    </div>
  );
}
