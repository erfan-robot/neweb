import { z } from "zod";

// Ein generischer TreeNode mit beliebigen weiteren Properties
export const TreeNodeSchema: z.ZodType<any> = z.lazy(() =>
  z.object({
    // Beispiel: type, label, props, etc.
    type: z.string().optional(),
    label: z.string().optional(),
    props: z.record(z.any()).optional(),
    // Rekursive Children
    children: z.array(TreeNodeSchema).optional(),
    // ...weitere Felder nach Bedarf
  })
);

// Ein Tree ist einfach ein Array von TreeNodes
export const TreeSchema = z.array(TreeNodeSchema);