import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type {
  AartiTimingsFields,
  Announcement,
  EventFields,
  GalleryItemFields,
} from "../backend";
import { useActor } from "./useActor";

export function useAartiTimings() {
  const { actor, isFetching } = useActor();
  return useQuery<AartiTimingsFields | null>({
    queryKey: ["aartiTimings"],
    queryFn: async () => {
      if (!actor) return null;
      return actor.getAartiTimings();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useAllEvents() {
  const { actor, isFetching } = useActor();
  return useQuery<EventFields[]>({
    queryKey: ["events"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllEvents();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useAllAnnouncements() {
  const { actor, isFetching } = useActor();
  return useQuery<Announcement[]>({
    queryKey: ["announcements"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllAnnouncements();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useAllGalleryItems() {
  const { actor, isFetching } = useActor();
  return useQuery<GalleryItemFields[]>({
    queryKey: ["galleryItems"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllGalleryItems();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useIsAdmin() {
  const { actor, isFetching } = useActor();
  return useQuery<boolean>({
    queryKey: ["isAdmin"],
    queryFn: async () => {
      if (!actor) return false;
      return actor.isCallerAdmin();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useCreateEvent() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (event: EventFields) => {
      if (!actor) throw new Error("Actor not ready");
      return actor.createEvent(event);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["events"] });
    },
  });
}

export function useCreateAnnouncement() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (announcement: Announcement) => {
      if (!actor) throw new Error("Actor not ready");
      return actor.createAnnouncement(announcement);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["announcements"] });
    },
  });
}

export function useAddGalleryItem() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (item: GalleryItemFields) => {
      if (!actor) throw new Error("Actor not ready");
      return actor.addGalleryItem(item);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["galleryItems"] });
    },
  });
}

export function useUpdateAartiTimings() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (timings: AartiTimingsFields) => {
      if (!actor) throw new Error("Actor not ready");
      return actor.updateAartiTimings(timings);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["aartiTimings"] });
    },
  });
}
