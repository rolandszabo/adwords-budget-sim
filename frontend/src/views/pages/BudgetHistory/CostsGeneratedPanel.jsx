import { Card, Badge } from 'react-bootstrap';
import { TbCash } from 'react-icons/tb';

const CostsGeneratedPanel = ({ costs }) => {
    const groupCostsByDate = (costs) => {
        const grouped = {};
        costs.forEach(cost => {
            const date = cost.date;
            if (!grouped[date]) {
                grouped[date] = [];
            }
            grouped[date].push(cost);
        });
        return grouped;
    };

    return (
        <Card className="mb-4 border">
            <Card.Header className="bg-light d-flex align-items-center">
                <TbCash className="me-2 fs-4 text-success" />
                <h6 className="mb-0">Costs Generated</h6>
                <Badge bg="success" className="ms-auto">{costs.length} events</Badge>
            </Card.Header>
            <Card.Body style={{ maxHeight: '800px', overflowY: 'auto' }}>
                {costs.length === 0 ? (
                    <p className="text-muted">No costs generated (budget may have been 0).</p>
                ) : (
                    Object.entries(groupCostsByDate(costs)).map(([date, dateCosts]) => (
                        <div key={date} className="mb-3">
                            <strong className="text-primary">{date}:</strong>
                            <div className="ms-3">
                                {dateCosts.map((cost, idx) => (
                                    <Badge key={idx} bg="light" text="dark" className="me-2 mb-1">
                                        {cost.amount.toFixed(2)} <small className="text-muted">({cost.time})</small>
                                    </Badge>
                                ))}
                            </div>
                        </div>
                    ))
                )}
            </Card.Body>
        </Card>
    );
};

export default CostsGeneratedPanel;
