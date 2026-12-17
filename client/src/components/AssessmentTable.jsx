export default function AssessmentTable({ assessments, onEdit, onDelete }) {
  if (assessments.length === 0) {
    return <p className="muted">No assessments yet. Add the first one.</p>;
  }

  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            <th>Title</th>
            <th>Type</th>
            <th>Weight</th>
            <th>Score</th>
            <th>Due</th>
            <th>Status</th>
            <th />
          </tr>
        </thead>
        <tbody>
          {assessments.map((item) => (
            <tr key={item.id}>
              <td>{item.title}</td>
              <td>{item.type}</td>
              <td>{item.weightPercent}%</td>
              <td>
                {item.score == null ? "-" : `${item.score} / ${item.maxScore}`}
              </td>
              <td>{item.dueDate ?? "-"}</td>
              <td>
                <span className="badge">{item.status}</span>
              </td>
              <td>
                <div className="row">
                  <button type="button" onClick={() => onEdit(item)}>
                    Edit
                  </button>
                  <button
                    type="button"
                    className="danger"
                    onClick={() => onDelete(item)}
                  >
                    Delete
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
