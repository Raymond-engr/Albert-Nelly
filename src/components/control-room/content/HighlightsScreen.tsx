"use client";

import { useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { highlightsApi } from "@/lib/control-room/content-api";
import { call } from "@/lib/control-room/http";
import { can } from "@/lib/control-room/roles";
import { useDb, useSession } from "@/lib/control-room/store";
import { toast } from "@/lib/control-room/toast";
import { getPublicMediaUrl, validateUpload } from "@/lib/media";
import type { HighlightItem } from "@/lib/control-room/types";
import { ConfirmModal } from "../ui/ConfirmModal";
import { Field, inputCls } from "../ui/Field";
import { Icon } from "../ui/Icon";
import { Overlay } from "../ui/Overlay";
import { Badge, btn, Card, EmptyState, PageHeader } from "../ui/kit";
import { Segmented } from "../ui/Segmented";
import { Switch } from "../ui/Switch";

const KIND_LABEL: Record<HighlightItem["kind"], string> = { photo: "Photo", chat: "Chat screenshot" };

/** Reads the real pixel size of the chosen file, so the site can reserve the right space before the image loads. */
function readSize(file: File): Promise<{ width: number; height: number }> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      resolve({ width: img.naturalWidth, height: img.naturalHeight });
      URL.revokeObjectURL(url);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("This image could not be read. Try another file."));
    };
    img.src = url;
  });
}

const newId = () => `h${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;

function HighlightForm({ item, onClose }: { item: HighlightItem | null; onClose: () => void }) {
  const [kind, setKind] = useState<HighlightItem["kind"]>(item?.kind ?? "photo");
  const [caption, setCaption] = useState(item?.caption ?? "");
  const [alt, setAlt] = useState(item?.alt ?? "");
  const [published, setPublished] = useState(item?.published ?? true);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [size, setSize] = useState<{ width: number; height: number } | null>(item ? { width: item.width, height: item.height } : null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(item ? getPublicMediaUrl(item.imagePath) : null);
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const check = validateUpload("highlight", file.type, file.size);
    if (!check.valid) {
      setErrors((prev) => ({ ...prev, image: check.error || "Invalid file" }));
      return;
    }
    try {
      const measured = await readSize(file);
      setSize(measured);
      setImageFile(file);
      setPreviewUrl(URL.createObjectURL(file));
      setErrors((prev) => {
        const next = { ...prev };
        delete next.image;
        return next;
      });
    } catch (err) {
      setErrors((prev) => ({ ...prev, image: err instanceof Error ? err.message : "This image could not be read." }));
    }
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!previewUrl || !size) {
      setErrors({ image: "Choose an image." });
      return;
    }
    setSaving(true);
    try {
      let imagePath = item?.imagePath ?? "";
      if (imageFile) {
        // A new id for every upload, so a replaced image never shows an old cached copy.
        const uploadRes = await call<{ signedUrl: string; path: string }>("POST", "/api/control-room/uploads", {
          entityType: "highlight",
          entityId: newId(),
          contentType: imageFile.type,
          size: imageFile.size,
        });
        if (!uploadRes?.signedUrl) throw new Error("The upload could not be started.");
        const put = await fetch(uploadRes.signedUrl, { method: "PUT", headers: { "Content-Type": imageFile.type }, body: imageFile });
        if (!put.ok) {
          const detail = await put.text().catch(() => "");
          throw new Error(detail ? `Image upload failed: ${detail}` : `Image upload failed (${put.status}).`);
        }
        imagePath = uploadRes.path;
      }
      const data = { kind, imagePath, width: size.width, height: size.height, caption: caption.trim(), alt: alt.trim(), published };
      if (item) await highlightsApi.update(item.id, data);
      else await highlightsApi.create(data);
      toast(item ? "Highlight saved." : "Highlight added.");
      onClose();
    } catch (err: unknown) {
      setErrors({ form: err instanceof Error ? err.message : "Failed to save the highlight." });
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-4">
      {errors.form && <div className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{errors.form}</div>}

      <Field id="h-image" label="Image" error={errors.image} hint="JPEG, PNG or WebP up to 12 MB. It is shown as clear as you upload it.">
        {previewUrl ? (
          <div className="flex flex-col gap-2">
            <div className="flex max-h-72 w-full max-w-sm items-center justify-center overflow-hidden rounded-xl border border-line bg-cloud">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={previewUrl} alt="Preview" className="max-h-72 w-auto object-contain" />
            </div>
            <label className={btn("outline", "sm") + " w-fit cursor-pointer"}>
              Replace image
              <input ref={fileInputRef} type="file" accept="image/webp,image/png,image/jpeg" className="hidden" onChange={handleFile} />
            </label>
          </div>
        ) : (
          <label className="flex aspect-[4/3] max-w-sm cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-line bg-cloud/50 p-4 text-center transition hover:bg-cloud">
            <span className="mb-2 text-ink/60"><Icon name="image" size={24} /></span>
            <span className="text-sm font-semibold">Upload image</span>
            <span className="mt-1 text-xs text-ink/60">Blur phone numbers and names in chat screenshots before you upload.</span>
            <input ref={fileInputRef} type="file" accept="image/webp,image/png,image/jpeg" className="hidden" onChange={handleFile} />
          </label>
        )}
      </Field>

      <Field id="h-kind" label="What is it?">
        <select id="h-kind" className={inputCls} value={kind} onChange={(e) => setKind(e.target.value as HighlightItem["kind"])}>
          <option value="photo">Photo of someone in the hoodie</option>
          <option value="chat">Screenshot of a WhatsApp chat</option>
        </select>
      </Field>
      <Field id="h-caption" label="Caption (optional)" hint="Shown under the picture, for example a name or a place. Up to 200 characters.">
        <input id="h-caption" className={inputCls} value={caption} maxLength={200} onChange={(e) => setCaption(e.target.value)} />
      </Field>
      <Field id="h-alt" label="Description for screen readers (optional)" hint="Leave it empty and the site writes one for you.">
        <input id="h-alt" className={inputCls} value={alt} maxLength={300} onChange={(e) => setAlt(e.target.value)} />
      </Field>

      <div className="flex items-center gap-3">
        <Switch checked={published} onChange={setPublished} label="Show on the site" />
        <span className="text-[15px]">{published ? "Shown on the site" : "Hidden from the site"}</span>
      </div>
      <div className="flex justify-end gap-2">
        <button type="button" className={btn("ghost")} onClick={onClose} disabled={saving}>Cancel</button>
        <button type="submit" className={btn("brand")} disabled={saving}>{saving ? "Saving..." : item ? "Save highlight" : "Add highlight"}</button>
      </div>
    </form>
  );
}

/**
 * Highlights: photos of people in the Albert Nelly hoodie and screenshots of chats from finished deals.
 * The Highlights section on the site stays hidden until at least one of them is shown.
 */
export function HighlightsScreen() {
  const db = useDb();
  const staff = useSession();
  const [kind, setKind] = useState<"all" | HighlightItem["kind"]>("all");
  const [editing, setEditing] = useState<HighlightItem | "new" | null>(null);
  const [deleting, setDeleting] = useState<HighlightItem | null>(null);
  if (!staff) return null;

  const canEdit = can(staff.role, "highlights", "edit");
  const shown = db.highlights.filter((h) => h.published).length;
  const list = db.highlights.filter((h) => kind === "all" || h.kind === kind);

  const move = async (h: HighlightItem, dir: "earlier" | "later") => {
    try {
      await highlightsApi.move(h.id, dir);
    } catch (err) {
      toast(err instanceof Error ? err.message : "Could not move the highlight.");
    }
  };

  return (
    <>
      <PageHeader
        title="Highlights"
        description={
          <span className="inline-flex flex-wrap items-center gap-2">
            {shown} shown on the site.
            <Badge tone={shown > 0 ? "green" : "sun"}>{shown > 0 ? "Section is live" : "Section stays hidden until one is shown"}</Badge>
          </span>
        }
        actions={canEdit ? <button type="button" className={btn("brand")} onClick={() => setEditing("new")}><Icon name="plus" size={18} /> <span className="ml-1.5">Add highlight</span></button> : undefined}
      />
      <div className="mb-4 overflow-x-auto">
        <Segmented<"all" | HighlightItem["kind"]>
          label="Type"
          value={kind}
          onChange={setKind}
          options={[
            { value: "all", label: "All", count: db.highlights.length },
            { value: "photo", label: "Photos", count: db.highlights.filter((h) => h.kind === "photo").length },
            { value: "chat", label: "Chats", count: db.highlights.filter((h) => h.kind === "chat").length },
          ]}
        />
      </div>
      {list.length === 0 ? (
        <EmptyState icon="image" title="Nothing here yet">Add a photo or a chat screenshot. The first one makes the Highlights section appear on the site.</EmptyState>
      ) : (
        <Card pad={false}>
          <ul className="m-0 list-none divide-y divide-line p-0">
            {list.map((h) => {
              // Moving only makes sense against the full thread, not a filtered view.
              const at = db.highlights.findIndex((x) => x.id === h.id);
              return (
                <li key={h.id} className="flex flex-wrap items-center gap-x-4 gap-y-3 px-4 py-4">
                  <div className="flex size-16 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-line bg-cloud">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={getPublicMediaUrl(h.imagePath) || ""} alt="" className="size-full object-cover" />
                  </div>
                  <div className="min-w-0 flex-1 basis-56">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-[15px] font-semibold">{h.caption || "No caption"}</span>
                      <Badge tone="neutral">{KIND_LABEL[h.kind]}</Badge>
                    </div>
                    <div className="text-sm text-ink/70">{h.alt ? `Description: ${h.alt}` : "The site writes the description."}</div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Switch checked={h.published} onChange={(v) => void highlightsApi.update(h.id, { published: v })} label={`Show ${h.caption || "this highlight"} on the site`} disabled={!canEdit} />
                    <span className="w-16 text-sm">{h.published ? "Shown" : "Hidden"}</span>
                  </div>
                  {canEdit && (
                    <div className="flex gap-1">
                      <button type="button" className={btn("ghost", "sm", "!px-2")} aria-label="Move earlier on the thread" disabled={at <= 0} onClick={() => void move(h, "earlier")}><Icon name="arrowUp" size={18} /></button>
                      <button type="button" className={btn("ghost", "sm", "!px-2")} aria-label="Move later on the thread" disabled={at < 0 || at >= db.highlights.length - 1} onClick={() => void move(h, "later")}><Icon name="arrowDown" size={18} /></button>
                      <button type="button" className={btn("outline", "sm")} onClick={() => setEditing(h)}>Edit</button>
                      <button type="button" className={btn("ghost", "sm", "!px-2")} aria-label="Delete this highlight" onClick={() => setDeleting(h)}><Icon name="trash" size={18} /></button>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        </Card>
      )}
      <Overlay open={editing !== null} onClose={() => setEditing(null)} variant="modal" title={editing === "new" ? "Add a highlight" : "Edit highlight"}>
        <HighlightForm item={editing === "new" ? null : editing} onClose={() => setEditing(null)} />
      </Overlay>
      <ConfirmModal open={!!deleting} title="Delete this highlight?" confirmLabel="Delete highlight" onClose={() => setDeleting(null)} onConfirm={async () => { if (deleting) { await highlightsApi.remove(deleting.id); toast("Highlight deleted."); } setDeleting(null); }}>
        The picture is removed from the site and from storage. To keep it but hide it, turn off “Show on the site” instead.
      </ConfirmModal>
    </>
  );
}
