import { useState, useMemo } from "react"

export function useSort(items, defaultKey = null) {
  const [sortKey, setSortKey] = useState(defaultKey)
  const [asc, setAsc] = useState(true)

  const sorted = useMemo(() => {
    if (!sortKey) return items
    const copy = [...items]
    copy.sort((a, b) => {
      let va = a[sortKey], vb = b[sortKey]
      if (va == null) va = ""
      if (vb == null) vb = ""
      if (typeof va === "string") va = va.toLowerCase()
      if (typeof vb === "string") vb = vb.toLowerCase()
      if (va < vb) return asc ? -1 : 1
      if (va > vb) return asc ? 1 : -1
      return 0
    })
    return copy
  }, [items, sortKey, asc])

  function toggleSort(key) {
    if (sortKey === key) setAsc(a => !a)
    else { setSortKey(key); setAsc(true) }
  }

  const indicator = (key) => (sortKey === key ? (asc ? " ▲" : " ▼") : "")

  return { sorted, toggleSort, indicator }
}
