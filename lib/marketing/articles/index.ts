import type { MarketingLocale } from "../content";
import { sqArticles } from "./sq";
import { enArticles } from "./en";
import { deArticles } from "./de";
import type { EditorialArticle } from "./types";

export const articles: Record<MarketingLocale, EditorialArticle[]> = {
  sq: sqArticles, en: enArticles, de: deArticles,
};

export const editorialCopy = {
  sq: {
    label: "Këshilla për pronarët", description: "Udhëzime praktike për kujdesin e pronës në Kosovë kur jetoni jashtë vendit.",
    author: "Ekipi i Strehë", published: "Publikuar më", contents: "Në këtë artikull", related: "Lexoni edhe", services: "Shërbimet e kujdesit dhe mirëmbajtjes", process: "Si funksionon kujdesi i pronës", cta: "Organizoni kujdesin për pronën tuaj", contact: "Kontaktoni Strehë", whatsapp: "Shkruani në WhatsApp",
    ctaBody: "Na tregoni ku ndodhet prona juaj dhe sa kohë do të mungoni. Diskutoni disponueshmërinë, vizitat dhe raportimin para se të vendosni.",
    availability: "Strehë aktualisht regjistron interesin e pronarëve që jetojnë jashtë Kosovës. Aktivizimi i shërbimit, pagesat dhe marrja e çelësave bëhen vetëm pas përfundimit të regjistrimit të biznesit dhe marrëveshjes përkatëse.",
    whatsappMessage: "Përshëndetje Strehë, dëshiroj të pyes për kujdesin e pronës sime në Kosovë.",
  },
  en: {
    label: "Owner guides", description: "Practical guides to caring for your property in Kosovo while you live abroad.",
    author: "Strehë team", published: "Published", contents: "In this article", related: "Read next", services: "Property care and maintenance services", process: "How property care works", cta: "Arrange care for your property", contact: "Contact Strehë", whatsapp: "Message on WhatsApp",
    ctaBody: "Tell us where your property is and how long you will be away. Discuss availability, visits and reporting before deciding.",
    availability: "Strehë is currently registering interest from owners living outside Kosovo. Service activation, payments and key handover take place only after business registration is completed and the relevant agreement is in place.",
    whatsappMessage: "Hello Strehë, I would like to ask about care for my property in Kosovo.",
  },
  de: {
    label: "Ratgeber für Eigentümer", description: "Praktische Hinweise zur Betreuung Ihrer Immobilie im Kosovo, während Sie im Ausland leben.",
    author: "Strehë-Team", published: "Veröffentlicht am", contents: "In diesem Artikel", related: "Weiterlesen", services: "Leistungen für Betreuung und Instandhaltung", process: "So funktioniert die Immobilienbetreuung", cta: "Planen Sie die Betreuung Ihrer Immobilie", contact: "Strehë kontaktieren", whatsapp: "Über WhatsApp schreiben",
    ctaBody: "Teilen Sie uns mit, wo Ihre Immobilie liegt und wie lange Sie abwesend sind. Besprechen Sie Verfügbarkeit, Besuche und Berichte, bevor Sie entscheiden.",
    availability: "Strehë erfasst derzeit das Interesse von Eigentümern, die außerhalb des Kosovo leben. Leistungsbeginn, Zahlungen und Schlüsselübergabe erfolgen erst nach Abschluss der Unternehmensregistrierung und der entsprechenden Vereinbarung.",
    whatsappMessage: "Hallo Strehë, ich möchte mich nach der Betreuung meiner Immobilie im Kosovo erkundigen.",
  },
} satisfies Record<MarketingLocale, Record<string, string>>;
