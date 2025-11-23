"use client";

import { useEffect, useRef } from "react";

interface Props {
  value: string;
  onChange: (html: string) => void;
}

export default function ContentEditor({ value, onChange }: Props) {
  const ref = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (ref.current && ref.current.innerHTML !== value) {
      ref.current.innerHTML = value || "";
    }
  }, [value]);

  const wrapSelection = (tag: string) => {
    const sel = window.getSelection();
    if (!sel || sel.rangeCount === 0) return;
    const range = sel.getRangeAt(0);
    const content = range.extractContents();
    const el = document.createElement(tag);
    el.appendChild(content);
    range.insertNode(el);
    onChange(ref.current?.innerHTML || "");
  };

  const makeList = (type: "ul" | "ol") => {
    const sel = window.getSelection();
    if (!sel || sel.rangeCount === 0) return;
    const range = sel.getRangeAt(0);
    const text = range.toString().trim();
    if (!text) return;
    const list = document.createElement(type);
    text.split(/\n+/).forEach(t => {
      const li = document.createElement("li");
      li.textContent = t;
      list.appendChild(li);
    });
    range.deleteContents();
    range.insertNode(list);
    onChange(ref.current?.innerHTML || "");
  };

  const toolbarBtn = (label: string, onClick: () => void) => (
    <button
      type="button"
      onClick={onClick}
      className="px-2 py-1 text-sm border rounded-md bg-white hover:bg-gray-50"
    >
      {label}
    </button>
  );

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap gap-2">
        {toolbarBtn("H2", () => wrapSelection("h2"))}
        {toolbarBtn("H3", () => wrapSelection("h3"))}
        {toolbarBtn("Paragraf", () => wrapSelection("p"))}
        {toolbarBtn("Kalın", () => wrapSelection("strong"))}
        {toolbarBtn("İtalik", () => wrapSelection("em"))}
        {toolbarBtn("Liste", () => makeList("ul"))}
        {toolbarBtn("Numaralı Liste", () => makeList("ol"))}
      </div>
      <div
        ref={ref}
        contentEditable
        onInput={() => onChange(ref.current?.innerHTML || "")}
        className="w-full h-[50vh] border rounded-lg p-3 text-sm"
      />
    </div>
  );
}