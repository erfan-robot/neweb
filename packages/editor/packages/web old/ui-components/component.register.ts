import { Box } from "./box.tsx";
import { Button } from "./button.tsx";
import { Stack } from "./stack.tsx";
import { Text } from "./text.tsx";
import { Input } from "./input.tsx";
import { Image } from "./image.tsx";
import { Divider } from "./divider.tsx";
import { Grid } from "./grid.tsx";
import { Card } from "./card.tsx";
import { Spacer } from "./spacer.tsx";
import { List } from "./list.tsx";
import { Avatar } from "./avatar.tsx";
import { Badge } from "./badge.tsx";
import { Progress } from "./progress.tsx";
import { Alert } from "./alert.tsx";
import { Select } from "./select.tsx";
import { Checkbox } from "./checkbox.tsx";
import { Radio } from "./radio.tsx";
import { Switch } from "./switch.tsx";
import { Textarea } from "./textarea.tsx";
import { Tabs } from "./tabs.tsx";
import { Modal } from "./modal.tsx";
import { Tree } from "./tree.tsx";

export const componentRegistry = {
  box: Box,
  button: Button,
  stack: Stack,
  text: Text,
  input: Input,
  image: Image,
  divider: Divider,
  grid: Grid,
  card: Card,
  spacer: Spacer,
  list: List,
  avatar: Avatar,
  badge: Badge,
  progress: Progress,
  alert: Alert,
  select: Select,
  checkbox: Checkbox,
  radio: Radio,
  switch: Switch,
  textarea: Textarea,
  tabs: Tabs,
  modal: Modal,
  tree: Tree
} as const;