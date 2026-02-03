import { Card, Table, Badge } from 'react-bootstrap';
import { TbEye } from 'react-icons/tb';

const BudgetValuesPanel = ({ selectedHistory, values }) => {
    return (
        <Card className="mb-4 border">
            <Card.Header className="bg-light">
                <h6 className="mb-0">
                    Budget Values
                    {selectedHistory && <Badge bg="info" className="ms-2">#{selectedHistory}</Badge>}
                </h6>
            </Card.Header>
            <Card.Body>
                {!selectedHistory ? (
                    <EmptyState />
                ) : values.length === 0 ? (
                    <p className="text-muted mb-0">No values found.</p>
                ) : (
                    <ValuesTable values={values} />
                )}
            </Card.Body>
        </Card>
    );
};

const EmptyState = () => (
    <div className="text-center py-4">
        <TbEye className="fs-1 text-muted mb-2" />
        <p className="text-muted mb-0">Select a history to view its values.</p>
    </div>
);

const formatDateTime = (datetime) => {
    const date = new Date(datetime);
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const year = date.getFullYear();
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    return `${day}.${month}.${year} ${hours}:${minutes}`;
};

const ValuesTable = ({ values }) => (
    <>
        <Badge bg="success" className="mb-2">{values.length} budget changes</Badge>
        <div style={{ maxHeight: '300px', overflowY: 'auto' }}>
            <Table striped hover size="sm">
                <thead className="sticky-top bg-white">
                    <tr>
                        <th>Date & Time</th>
                        <th>Budget</th>
                    </tr>
                </thead>
                <tbody>
                    {values.map((value) => (
                        <tr key={value.value_id}>
                            <td><code>{formatDateTime(value.change_datetime)}</code></td>
                            <td>
                                <Badge bg={parseFloat(value.budget_amount) === 0 ? 'danger' : 'success'}>
                                    {parseFloat(value.budget_amount).toFixed(2)}
                                </Badge>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </Table>
        </div>
    </>
);

export default BudgetValuesPanel;
