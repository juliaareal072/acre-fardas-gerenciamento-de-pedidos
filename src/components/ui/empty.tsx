export function Empty({ colSpan, title }: { colSpan: number; title: string }) {
  return (
    <tr>
      <td className="table-empty" colSpan={colSpan}>
        <strong>{title}</strong>
      </td>
    </tr>
  );
}
