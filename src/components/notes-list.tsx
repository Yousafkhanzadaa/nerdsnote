import { useMemo, useState, type Ref } from "react"
import { Plus, Search, Trash2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { notePreviewText, richTextToPlainText } from "@/lib/note-content"
import { cn } from "@/lib/utils"

interface LibraryNote {
  id: string
  title: string
  content: string
}

interface NotesListProps {
  notes: LibraryNote[]
  activeNoteId: string | null
  searchQuery: string
  onSearchChange: (value: string) => void
  searchRef: Ref<HTMLInputElement>
  onNew: () => void
  onSelect: (id: string) => void
  onDelete: (id: string) => void
  ready: boolean
  busy: boolean
}

function NotePreview({ content }: { content: string }) {
  const preview = useMemo(() => notePreviewText(content), [content])
  return <span className="mt-0.5 block truncate text-xs text-muted-foreground">{preview || "Empty note"}</span>
}

export function NotesList({ notes, activeNoteId, searchQuery, onSearchChange, searchRef, onNew, onSelect, onDelete, ready, busy }: NotesListProps) {
  // Edits replace the note object, so cached text for earlier revisions can be collected.
  const [searchText] = useState(() => new WeakMap<LibraryNote, string>())
  const query = searchQuery.trim().toLowerCase()
  const matches = useMemo(() => {
    if (!query) return notes
    return notes.filter(note => {
      if (note.title.toLowerCase().includes(query)) return true
      let body = searchText.get(note)
      if (body === undefined) {
        body = richTextToPlainText(note.content).toLowerCase()
        searchText.set(note, body)
      }
      return body.includes(query)
    })
  }, [notes, query, searchText])

  return (
    <>
      <div className="shrink-0 px-5 pb-4">
        <div className="relative mb-3">
          <Search aria-hidden="true" className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <input type="search" ref={searchRef} aria-label="Search notes" placeholder="Search notes" value={searchQuery}
            onChange={event => onSearchChange(event.target.value)}
            className="h-10 w-full rounded-md border border-input bg-background pr-3 pl-9 text-sm focus-visible:outline-ring" />
        </div>
        <Button type="button" onClick={onNew} disabled={!ready || busy} className="w-full"><Plus /> New note</Button>
      </div>
      <div className="scrollbar-theme min-h-0 flex-1 overflow-y-auto border-t border-border/70 px-3 py-2">
        {ready && matches.length === 0 && (
          <p className="px-3 py-5 text-sm text-muted-foreground">{query ? "No matching notes." : "No notes yet."}</p>
        )}
        {matches.map(note => (
          <div key={note.id} className={cn("group my-1 flex items-center rounded-md hover:bg-accent/55", activeNoteId === note.id && "bg-accent")}>
            <button type="button" onClick={() => onSelect(note.id)} aria-current={activeNoteId === note.id ? "true" : undefined}
              className="min-w-0 flex-1 rounded-md px-3 py-3 text-left focus-visible:outline-2 focus-visible:outline-ring">
              <span className="block truncate font-serif text-lg">{note.title || "Untitled"}</span>{" "}
              <NotePreview content={note.content} />
            </button>
            <Button type="button" variant="ghost" size="icon" aria-label={`Delete ${note.title || "untitled note"}`}
              disabled={busy} onClick={() => onDelete(note.id)}
              className="mr-1 text-muted-foreground [@media(hover:hover)_and_(pointer:fine)]:opacity-0 group-focus-within:opacity-100 group-hover:opacity-100">
              <Trash2 />
            </Button>
          </div>
        ))}
      </div>
    </>
  )
}
