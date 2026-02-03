import { Card, Table, Button, Spinner, Badge } from 'react-bootstrap';
import { TbEye, TbTrash, TbRefresh, TbFileSpreadsheet, TbEdit } from 'react-icons/tb';

const BudgetHistoriesList = ({
    histories,
    selectedHistory,
    loading,
    onRefresh,
    onView,
    onEdit,
    onDelete
}) => {
    return (
        <Card className="mb-4 border">
            <Card.Header className="d-flex justify-content-between align-items-center bg-light">
                <h6 className="mb-0">Budget Histories</h6>
                <Button variant="outline-primary" size="sm" onClick={onRefresh}>
                    <TbRefresh className="me-1" /> Refresh
                </Button>
            </Card.Header>
            <Card.Body>
                {loading ? (
                    <div className="text-center py-4">
                        <Spinner animation="border" variant="primary" />
                    </div>
                ) : histories.length === 0 ? (
                    <EmptyState />
                ) : (
                    <HistoriesTable
                        histories={histories}
                        selectedHistory={selectedHistory}
                        onView={onView}
                        onEdit={onEdit}
                        onDelete={onDelete}
                    />
                )}
            </Card.Body>
        </Card>
    );
};

const EmptyState = () => (
    <div className="text-center py-4">
        <TbFileSpreadsheet className="fs-1 text-muted mb-2" />
        <p className="text-muted mb-0">No budget histories found.</p>
        <p className="small text-muted">Upload a CSV file to get started.</p>
    </div>
);

const HistoriesTable = ({ histories, selectedHistory, onView, onEdit, onDelete }) => (
    <Table striped hover responsive size="sm">
        <thead>
            <tr>
                <th>ID</th>
                <th>Name</th>
                <th>Period</th>
                <th>Actions</th>
            </tr>
        </thead>
        <tbody>
            {histories.map((history) => (
                <tr key={history.history_id} className={selectedHistory === history.history_id ? 'table-primary' : ''}>
                    <td><Badge bg="secondary">{history.history_id}</Badge></td>
                    <td>{history.name || <span className="text-muted">-</span>}</td>
                    <td><code className="small">{history.start_date} - {history.end_date}</code></td>
                    <td>
                        <Button variant="outline-info" size="sm" className="me-1" onClick={() => onView(history.history_id)} title="View values">
                            <TbEye />
                        </Button>
                        <Button variant="outline-warning" size="sm" className="me-1" onClick={() => onEdit(history)} title="Edit">
                            <TbEdit />
                        </Button>
                        <Button variant="outline-danger" size="sm" onClick={() => onDelete(history.history_id)} title="Delete">
                            <TbTrash />
                        </Button>
                    </td>
                </tr>
            ))}
        </tbody>
    </Table>
);

export default BudgetHistoriesList;
