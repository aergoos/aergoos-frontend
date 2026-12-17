"use client";

import React from "react";

function renderInline(text) {
  const tokenRegex =
    /(`[^`]+`|\*\*[^*]+\*\*|\*[^*]+\*|\[[^\]]+\]\(https?:\/\/[^)]+\)|https?:\/\/[^\s)]+)/g;

  const parts = [];
  let lastIndex = 0;
  let match;

  while ((match = tokenRegex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      parts.push(text.slice(lastIndex, match.index));
    }

    const token = match[0];
    const key = `${match.index}-${token.length}`;

    if (token.startsWith("`") && token.endsWith("`")) {
      parts.push(
        <code
          key={key}
          className="rounded bg-black/10 px-1.5 py-0.5 font-JetBrain text-xs break-all"
        >
          {token.slice(1, -1)}
        </code>,
      );
    } else if (token.startsWith("**") && token.endsWith("**")) {
      parts.push(
        <strong key={key} className="font-JetBrain font-bold">
          {token.slice(2, -2)}
        </strong>,
      );
    } else if (token.startsWith("*") && token.endsWith("*")) {
      parts.push(
        <em key={key} className="italic">
          {token.slice(1, -1)}
        </em>,
      );
    } else if (token.startsWith("[")) {
      const linkMatch = token.match(/^\[([^\]]+)\]\((https?:\/\/[^)]+)\)$/);
      if (linkMatch) {
        parts.push(
          <a
            key={key}
            href={linkMatch[2]}
            target="_blank"
            rel="noopener noreferrer"
            className="text-orange underline underline-offset-2 hover:opacity-80 break-all"
          >
            {linkMatch[1]}
          </a>,
        );
      } else {
        parts.push(token);
      }
    } else if (token.startsWith("http://") || token.startsWith("https://")) {
      parts.push(
        <a
          key={key}
          href={token}
          target="_blank"
          rel="noopener noreferrer"
          className="text-orange underline underline-offset-2 hover:opacity-80 break-all"
        >
          {token}
        </a>,
      );
    } else {
      parts.push(token);
    }

    lastIndex = tokenRegex.lastIndex;
  }

  if (lastIndex < text.length) {
    parts.push(text.slice(lastIndex));
  }

  return parts;
}

export default function ChatMessage({ text }) {
  const normalized = String(text || "").replace(/\r\n/g, "\n");
  const blocks = normalized.split(/(```[\s\S]*?```)/g);

  return (
    <div className="space-y-2.5 break-words [overflow-wrap:anywhere] font-JetBrainReg text-sm leading-6">
      {blocks.map((block, blockIdx) => {
        if (block.startsWith("```") && block.endsWith("```")) {
          const content = block.slice(3, -3).replace(/^[a-zA-Z0-9_-]*\n/, "");
          return (
            <pre
              key={blockIdx}
              className="overflow-x-auto rounded-xl bg-black p-3 font-JetBrain text-xs leading-5 text-cream"
            >
              <code>{content}</code>
            </pre>
          );
        }

        const lines = block.split("\n");
        const elements = [];
        let listItems = [];
        let listType = null;

        const flushList = (keyPrefix) => {
          if (listItems.length === 0) return;
          if (listType === "ol") {
            elements.push(
              <ol
                key={`${keyPrefix}-ol-${elements.length}`}
                className="list-decimal space-y-1 pl-5"
              >
                {listItems}
              </ol>,
            );
          } else {
            elements.push(
              <ul
                key={`${keyPrefix}-ul-${elements.length}`}
                className="list-disc space-y-1 pl-5"
              >
                {listItems}
              </ul>,
            );
          }
          listItems = [];
          listType = null;
        };

        lines.forEach((rawLine, lineIdx) => {
          const line = rawLine.trim();

          if (!line) {
            flushList(`${blockIdx}-${lineIdx}`);
            return;
          }

          const headingMatch = line.match(/^(#{1,4})\s+(.+)$/);
          if (headingMatch) {
            flushList(`${blockIdx}-${lineIdx}`);
            const level = headingMatch[1].length;
            const sizeClass =
              level === 1
                ? "text-base"
                : level === 2
                  ? "text-sm"
                  : "text-sm";
            elements.push(
              <p
                key={`${blockIdx}-${lineIdx}`}
                className={`pt-1 font-JetBrain font-bold ${sizeClass}`}
              >
                {renderInline(headingMatch[2])}
              </p>,
            );
            return;
          }

          const ulMatch = line.match(/^[-*•]\s+(.+)$/);
          if (ulMatch) {
            if (listType && listType !== "ul") {
              flushList(`${blockIdx}-${lineIdx}`);
            }
            listType = "ul";
            listItems.push(
              <li key={`${blockIdx}-${lineIdx}`}>{renderInline(ulMatch[1])}</li>,
            );
            return;
          }

          const olMatch = line.match(/^\d+\.\s+(.+)$/);
          if (olMatch) {
            if (listType && listType !== "ol") {
              flushList(`${blockIdx}-${lineIdx}`);
            }
            listType = "ol";
            listItems.push(
              <li key={`${blockIdx}-${lineIdx}`}>{renderInline(olMatch[1])}</li>,
            );
            return;
          }

          flushList(`${blockIdx}-${lineIdx}`);
          elements.push(
            <p key={`${blockIdx}-${lineIdx}`}>{renderInline(line)}</p>,
          );
        });

        flushList(`${blockIdx}-end`);

        return <React.Fragment key={blockIdx}>{elements}</React.Fragment>;
      })}
    </div>
  );
}
