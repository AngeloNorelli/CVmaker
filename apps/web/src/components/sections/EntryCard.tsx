import type { ReactNode } from "react";
import {
  Button,
  Group,
  Paper,
  Stack,
  Text,
} from "@mantine/core";

export function EntryCard({
  title,
  onRemove,
  children,
}: Readonly<{
  title: string;
  onRemove: () => void;
  children: ReactNode;
}>) {
  return (
    <Paper withBorder p="sm">
      <Stack gap="sm">
        <Group justify="space-between">
          <Text fw={600}>{title}</Text>
          <Button size="xs" color="red" variant="subtle" onClick={onRemove}>
            Remove
          </Button>
        </Group>
        {children}
      </Stack>
    </Paper>
  );
}