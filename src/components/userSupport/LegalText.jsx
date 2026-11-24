import React from "react";
import { Typography } from "antd";

// Красивая типографика текста правового документа.
// Документ состоит из разделов вида «1. Заголовок», внутри каждого —
// пункты вида «1.1. Текст…». Дополнительно поддерживаются:
// — блоки-таблицы (строки вида «| … | … |») — приложения к документам;
// — заголовки вида «Приложение 1»;
// — маркированные списки (строки, начинающиеся с «- »);
// — автоматическое превращение URL в ссылки.
const SECTION_RE = /^\d+\.\s/;
const SUBITEM_RE = /^\d+\.\d+\./;
const BULLET_RE = /^[-–—]\s+/;
const APPENDIX_RE = /^(Приложение|Дадатак)\s*\d+/i;
const URL_SPLIT_RE = /(https?:\/\/[^\s,;)«»"]+)/g;

const isTableLine = (line) => line.trim().startsWith("|");

const isSeparatorRow = (cells) =>
  cells.length > 0 && cells.every((cell) => /^:?-{2,}:?$/.test(cell) || cell === "");

function parseTable(lines) {
  const rows = lines.map((line) =>
    line
      .trim()
      .replace(/^\|/, "")
      .replace(/\|$/, "")
      .split("|")
      .map((cell) => cell.trim())
  );
  const [header, ...rest] = rows;
  return { header, body: rest.filter((row) => !isSeparatorRow(row)) };
}

// Текст с автоматическими ссылками на URL.
function Linkified({ text }) {
  const parts = String(text).split(URL_SPLIT_RE);
  return (
    <>
      {parts.map((part, index) => {
        if (!/^https?:\/\//.test(part)) {
          return <React.Fragment key={index}>{part}</React.Fragment>;
        }
        // знаки препинания в конце предложения не входят в адрес ссылки
        const url = part.replace(/[.,;:!?]+$/, "");
        const tail = part.slice(url.length);
        return (
          <React.Fragment key={index}>
            <Typography.Link href={url} target="_blank" rel="noreferrer">
              {url}
            </Typography.Link>
            {tail}
          </React.Fragment>
        );
      })}
    </>
  );
}

function LegalTable({ lines }) {
  const { header, body } = parseTable(lines);
  return (
    <div className="legal-text__table-wrap">
      <table className="legal-text__table">
        <thead>
          <tr>
            {header.map((cell, index) => (
              <th key={index}>
                <Linkified text={cell} />
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {body.map((row, rowIndex) => (
            <tr key={rowIndex}>
              {row.map((cell, cellIndex) => (
                <td key={cellIndex}>
                  <Linkified text={cell} />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

// Группа строк-маркеров в виде нумерованного/маркированного списка.
function BulletList({ items }) {
  return (
    <ul className="legal-text__list">
      {items.map((item, index) => (
        <li key={index} className="legal-text__list-item">
          <Linkified text={item.replace(BULLET_RE, "")} />
        </li>
      ))}
    </ul>
  );
}

// Строки одного блока: маркеры собираются в списки, остальное — абзацами.
function Lines({ lines, itemClassName = "legal-text__item" }) {
  const elements = [];
  let bullets = [];

  const flushBullets = (key) => {
    if (!bullets.length) return;
    elements.push(<BulletList key={`b${key}`} items={bullets} />);
    bullets = [];
  };

  lines.forEach((line, index) => {
    if (BULLET_RE.test(line)) {
      bullets.push(line);
      return;
    }
    flushBullets(index);
    const itemMatch = line.match(/^(\d+\.\d+\.)\s*(.*)$/);
    if (itemMatch && itemClassName === "legal-text__item") {
      elements.push(
        <p className="legal-text__item" key={index}>
          <span className="legal-text__item-num">{itemMatch[1]}</span>
          <span className="legal-text__item-text">
            <Linkified text={itemMatch[2]} />
          </span>
        </p>
      );
      return;
    }
    elements.push(
      <p className={itemClassName} key={index}>
        <Linkified text={line} />
      </p>
    );
  });
  flushBullets("end");

  return <>{elements}</>;
}

// Текст разбивается на блоки по пустой строке. Таблицы принудительно
// отделяются пустой строкой, чтобы строка-заголовок и сама таблица
// не попадали в один блок.
function splitBlocks(text) {
  const lines = String(text || "").split("\n");
  const normalized = [];
  let insideTable = false;

  lines.forEach((raw) => {
    const isTable = isTableLine(raw);
    const prev = normalized[normalized.length - 1];
    if (isTable !== insideTable && prev !== "" && prev !== undefined) {
      normalized.push("");
    }
    normalized.push(raw);
    insideTable = isTable;
  });

  return normalized
    .join("\n")
    .split("\n\n")
    .map((block) => block.trim())
    .filter(Boolean);
}

function LegalText({ text }) {
  const blocks = splitBlocks(text);

  return (
    <div className="legal-text">
      {blocks.map((block, index) => {
        const lines = block
          .split("\n")
          .map((line) => line.trim())
          .filter(Boolean);
        const [firstLine, ...restLines] = lines;

        // Блок-таблица (приложения с перечнями и целями обработки)
        if (lines.every(isTableLine)) {
          return <LegalTable lines={lines} key={index} />;
        }

        // Заголовок приложения: «Приложение 1 / к Политике…»
        if (APPENDIX_RE.test(firstLine)) {
          return (
            <div className="legal-text__appendix" key={index}>
              <div className="legal-text__appendix-title">{firstLine}</div>
              {restLines.length > 0 && (
                <div className="legal-text__appendix-subtitle">
                  <Lines lines={restLines} itemClassName="legal-text__appendix-note" />
                </div>
              )}
            </div>
          );
        }

        const isSection =
          SECTION_RE.test(firstLine) && !SUBITEM_RE.test(firstLine);

        if (!isSection) {
          return (
            <div className="legal-text__block" key={index}>
              <Lines lines={lines} itemClassName="legal-text__paragraph" />
            </div>
          );
        }

        const sectionNumber = firstLine.match(/^(\d+)\./)[1];
        const sectionTitle = firstLine.replace(/^\d+\.\s*/, "");

        return (
          <div className="legal-text__section" key={index}>
            <div className="legal-text__section-head">
              <span className="legal-text__section-num">{sectionNumber}</span>
              <span className="legal-text__section-title">{sectionTitle}</span>
            </div>
            <Lines lines={restLines} />
          </div>
        );
      })}
    </div>
  );
}

export default LegalText;
