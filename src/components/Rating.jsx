export default function Rating({ media, total, size = "sm" }) {
  if (!total) {
    return <span className={`rating rating-${size} rating-empty`}>☆ Sem avaliações</span>
  }
  const cheias = Math.floor(media)
  const meia = media - cheias >= 0.25 && media - cheias < 0.75
  const arredondaCima = media - cheias >= 0.75
  const total5 = arredondaCima ? cheias + 1 : cheias

  const estrelas = []
  for (let i = 0; i < 5; i++) {
    if (i < total5) estrelas.push("full")
    else if (i === total5 && meia) estrelas.push("half")
    else estrelas.push("empty")
  }

  return (
    <span className={`rating rating-${size}`} aria-label={`${media.toFixed(1)} de 5`}>
      <span className="rating-stars">
        {estrelas.map((t, i) => (
          <span key={i} className={`star star-${t}`}>{t === "empty" ? "☆" : "★"}</span>
        ))}
      </span>
      <span className="rating-value">{media.toFixed(1)}</span>
      <span className="rating-count">({total})</span>
    </span>
  )
}
