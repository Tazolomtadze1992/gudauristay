"use client";

import { createContext, useContext, type ReactNode } from "react";
import { contactLinks, defaultContacts, type ContactLinks } from "@/lib/site";

const ContactsContext = createContext<ContactLinks>(contactLinks(defaultContacts));

/** Gives client components the owner's contact details (set in /admin/site). */
export function ContactsProvider({ value, children }: { value: ContactLinks; children: ReactNode }) {
  return <ContactsContext value={value}>{children}</ContactsContext>;
}

export const useContacts = () => useContext(ContactsContext);
