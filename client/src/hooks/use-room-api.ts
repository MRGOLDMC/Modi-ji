import { useMutation } from "@tanstack/react-query";
import { api } from "@shared/routes";

export function useCreateRoom() {
  return useMutation({
    mutationFn: async () => {
      const res = await fetch(api.rooms.create.path, {
        method: api.rooms.create.method,
      });
      if (!res.ok) throw new Error("Failed to create room");
      return api.rooms.create.responses[201].parse(await res.json());
    },
  });
}
