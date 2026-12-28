import { z } from 'zod'

const date = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'date AAAA-MM-JJ')

const price = z.object({
  kind: z.enum(['regular', 'special']),
  perLb: z.number().positive(),
  perKg: z.number().positive(),
  validFrom: date.optional(),
  validTo: date.optional(),
  checkedAt: date,
  source: z.string().optional(),
  confidence: z.enum(['high', 'medium', 'low']),
  note: z.string().optional(),
}).refine((p) => p.kind === 'regular' || (!!p.validFrom && !!p.validTo && p.validFrom <= p.validTo), { message: 'un spécial exige validFrom ≤ validTo' })

const chain = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  osmBrands: z.array(z.string().min(2)).min(1),
  scope: z.object({ province: z.string().optional(), fsaPrefixes: z.array(z.string().min(1)).optional() }).optional(),
  prices: z.array(price),
})

/** Format de public/prices.json (docs/data-format.md). Les champs inconnus sont ignorés. */
export const priceFileSchema = z.object({
  schemaVersion: z.literal(1),
  product: z.string(),
  currency: z.string(),
  generatedAt: z.string().refine((s) => !Number.isNaN(Date.parse(s)), 'date-heure ISO'),
  chains: z.array(chain).superRefine((cs, ctx) => {
    const seen = new Set<string>()
    for (const c of cs) {
      if (seen.has(c.id)) ctx.addIssue({ code: 'custom', message: `id de bannière en double : ${c.id}` })
      seen.add(c.id)
    }
  }),
})
