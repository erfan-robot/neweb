import { BoxSchema } from "./box.ts";
import {
  ButtonSchema,
  CardSchema,
  DividerSchema,
  GridSchema,
  ImageSchema,
  InputSchema,
  SpacerSchema,
  StackSchema,
  TextSchema,
  ListSchema,
  AvatarSchema,
  BadgeSchema,
  ProgressSchema,
  AlertSchema,
  SelectSchema,
  CheckboxSchema,
  RadioSchema,
  SwitchSchema,
  TextareaSchema,
  TabsSchema
} from "./index.ts";
import { z } from "zod";

export type ModalComponentType = {
  type: "modal";
  props?: {
    open: boolean;
    class?: string;
    title?: string;
    style?: string | Record<string, string>;
    dialogClass?: string;
    position?: "fixed" | "absolute" | "relative" | "static";
    align?: "start" | "center" | "end";
    justify?: "start" | "center" | "end";
    overlay?: "dark" | "light" | "blur" | "none";
    overlayStyle?: string | Record<string, string>;
    zIndex?: number; // NEU
    size?: "sm" | "md" | "lg" | "xl";
    header?: BaseComponentType[];
    footer?: BaseComponentType[];
    onClose?: unknown;
  };
};

export const ModalSchema: z.ZodType<ModalComponentType> = z.object({
  type: z.literal("modal"),
  props: z.object({
    open: z.boolean(),
    title: z.string().optional(),
    class: z.string().optional(),
    style: z.union([z.string(), z.record(z.string(), z.string())]).optional(),
    dialogClass: z.string().optional(),
    position: z.enum(["fixed", "absolute", "relative", "static"]).optional(),
    align: z.enum(["start", "center", "end"]).optional(),
    justify: z.enum(["start", "center", "end"]).optional(),
    overlay: z.enum(["dark", "light", "blur", "none"]).optional(),
    overlayStyle: z.union([z.string(), z.record(z.string(), z.string())]).optional(),
    zIndex: z.number().optional(),
    size: z.enum(["sm", "md", "lg", "xl"]).optional(),
    header: z.optional(z.array(z.lazy(() => BaseComponentSchema))),
    footer: z.optional(z.array(z.lazy(() => BaseComponentSchema))),
    onClose: z.unknown().optional(),
  }).optional()
});


// Rekursives Schema mit explizitem Typ
export const BaseComponentSchema = z.lazy(() =>
  z.union([
    BoxSchema,
    ButtonSchema,
    StackSchema,
    TextSchema,
    InputSchema,
    ImageSchema,
    DividerSchema,
    GridSchema,
    CardSchema,
    SpacerSchema,
    ListSchema,
    AvatarSchema,
    BadgeSchema,
    ProgressSchema,
    AlertSchema,
    SelectSchema,
    CheckboxSchema,
    RadioSchema,
    SwitchSchema,
    TextareaSchema,
    TabsSchema,
  ])
);

export type BaseComponentType = z.infer<typeof BaseComponentSchema>;

export const Connection = z.object({
  name: z.string(),
  scope: z.optional(z.enum(["app", "thread", "scene", "entity"])),
  bind: z.object({
    nwKey: z.string(),
    action: z.string(),
  }),
});

export type ConnectionType = z.infer<typeof Connection>;

export const LayoutType = z.object({
  name: z.string(),
  components: z.optional(z.array(BaseComponentSchema)),
  connections: z.optional(z.array(Connection)),
  modal: z.optional(ModalSchema),
});

export const EditorUiPayload = z.object({
  layouts: z.optional(z.array(LayoutType)),
});

export type LayoutTypeDef = z.infer<typeof LayoutType>;
