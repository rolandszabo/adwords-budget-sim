import { Card, Badge } from 'react-bootstrap';
import { TbCash } from 'react-icons/tb';

const CostsGeneratedTextPanel = ({ costText }) => {
    return (
        <Card className="mb-4 border">
            <Card.Header className="bg-light d-flex align-items-center">
                <TbCash className="me-2 fs-4 text-success" />
                <h6 className="mb-0">Costs Generated</h6>
            </Card.Header>
            <Card.Body>
                <pre className="bg-dark text-light p-3 rounded small">{ costText } </pre>
            </Card.Body>
        </Card>
    );
};

export default CostsGeneratedTextPanel;

