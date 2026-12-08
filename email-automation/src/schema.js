// Schemas zod stricts (miroir tickets/src/schema.js) : whitelist, bornes, strict().
import { z } from "zod";

export const CLASSES = [
  "prospect",
  "expiration",
  "facture",
  "incident",
  "autre",
];

export const urgentSchema = z
  .object({
    id: z.string().min(1).max(120),
    mailbox: z.string().min(1).max(254),
    sender: z.string().max(254).optional().default(""),
    subject: z.string().min(1).max(500),
    classe: z.enum(CLASSES),
    draft: z.string().max(5000).nullable().optional(),
    payload: z.record(z.unknown()).optional(),
  })
  .strict();

export const decisionSchema = z
  .object({
    action: z.enum(["validate", "edit", "reject"]),
    draft: z.string().max(5000).optional(),
  })
  .strict();

export const genererSchema = z
  .object({
    ton: z.enum(["formel", "neutre", "cordial"]).optional().default("neutre"),
    longueur: z
      .enum(["court", "standard", "detaille"])
      .optional()
      .default("standard"),
    langue: z.enum(["fr", "en"]).optional().default("fr"),
  })
  .strict();

export const rulesSchema = z
  .object({
    urgent_keywords: z.array(z.string().min(1).max(100)).max(200).optional(),
    vip_senders: z.array(z.string().min(1).max(254)).max(500).optional(),
    spam_rules: z.array(z.string().min(1).max(200)).max(200).optional(),
    notify_on: z.array(z.enum(CLASSES)).max(10).optional(),
    class_rules: z
      .record(
        z.object({
          actif: z.boolean(),
          mode: z.enum(["contains", "regex"]),
          poids: z.number().int().min(0).max(100),
          mots: z.array(z.string().min(1).max(100)).max(200),
        }),
      )
      .optional(),
    vip: z
      .array(
        z.object({
          nom: z.string().min(1).max(120),
          domaine: z.string().min(1).max(254),
          motif: z.string().max(200),
        }),
      )
      .max(200)
      .optional(),
    blacklist: z.array(z.string().min(1).max(254)).max(500).optional(),
  })
  .strict();

export const rechercheSchema = z
  .object({
    q: z
      .string()
      .min(1)
      .max(200)
      .refine((s) => s.trim().length > 0, "recherche vide"),
    limit: z.coerce.number().int().min(1).max(200).optional().default(50),
  })
  .strict();

export const documentSchema = z
  .object({
    titre: z.string().min(1).max(300),
    source: z.string().min(1).max(120).optional().default("manuel"),
    contenu: z.string().min(1).max(200000),
  })
  .strict();

export const programmerSchema = z
  .object({
    planifie_pour: z
      .string()
      .regex(
        /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}(:\d{2})?$/,
        "format AAAA-MM-JJ HH:MM attendu",
      ),
  })
  .strict();
