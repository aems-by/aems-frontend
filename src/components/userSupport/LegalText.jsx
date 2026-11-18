import { Typography } from "antd";

// Красивая типографика текста правового документа.
// Документ состоит из разделов вида «1. Заголовок»,
// внутри каждого — пункты вида «1.1. Текст…».
function LegalText({ text }) {
  const blocks = String(text || "")
    .split("\n\n")
    .map((block) => block.trim())
    .filter(Boolean);

  return (
    <div className="legal-text">
      {blocks.map((block, index) => {
        const lines = block
          .split("\n")
          .map((line) => line.trim())
          .filter(Boolean);
        const [firstLine, ...restLines] = lines;
        const isSection =
          /^\d+\.\s/.test(firstLine) && !/^\d+\.\d+\./.test(firstLine);

        if (!isSection) {
          return (
            <Typography.Paragraph key={index} className="legal-text__paragraph">
              {block}
            </Typography.Paragraph>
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
            {restLines.map((line, lineIndex) => {
              const itemMatch = line.match(/^(\d+\.\d+\.)\s*(.*)$/);
              if (!itemMatch) {
                return (
                  <p className="legal-text__item" key={lineIndex}>
                    {line}
                  </p>
                );
              }
              return (
                <p className="legal-text__item" key={lineIndex}>
                  <span className="legal-text__item-num">{itemMatch[1]}</span>
                  <span className="legal-text__item-text">{itemMatch[2]}</span>
                </p>
              );
            })}
          </div>
        );
      })}
    </div>
  );
}

export default LegalText;
