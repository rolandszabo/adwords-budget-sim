import { Card, Row, Col, Form, Spinner } from 'react-bootstrap';
import { TbUpload, TbFileSpreadsheet } from 'react-icons/tb';
import FileUploader from '@/components/FileUploader';

const BudgetUploadSection = ({
    files,
    setFiles,
    uploadName,
    setUploadName,
    onUpload,
    uploading
}) => {
    return (
        <Card className="mb-4 border">
            <Card.Header className="d-flex align-items-center bg-light">
                <TbUpload className="me-2 fs-4" />
                <h6 className="mb-0">Upload Budget History CSV</h6>
            </Card.Header>
            <Card.Body>
                <Row>
                    <Col lg={8}>
                        <Form.Group className="mb-3">
                            <Form.Label>History Name (optional)</Form.Label>
                            <Form.Control
                                type="text"
                                placeholder="e.g., January 2019 Campaign"
                                value={uploadName}
                                onChange={(e) => setUploadName(e.target.value)}
                            />
                        </Form.Group>

                        <FileUploader
                            files={files}
                            setFiles={setFiles}
                            onUpload={onUpload}
                            accept={{
                                'text/csv': ['.csv'],
                                'application/vnd.ms-excel': ['.csv']
                            }}
                            maxSize={1024 * 1024 * 5}
                            maxFileCount={1}
                            disabled={uploading}
                        />

                        {uploading && (
                            <div className="text-center mt-3">
                                <Spinner animation="border" variant="primary" size="sm" />
                                <span className="ms-2">Uploading and processing CSV...</span>
                            </div>
                        )}
                    </Col>
                    <Col lg={4}>
                        <CsvFormatGuide />
                    </Col>
                </Row>
            </Card.Body>
        </Card>
    );
};

const CsvFormatGuide = () => (
    <Card className="bg-light">
        <Card.Header>
            <TbFileSpreadsheet className="me-2" />
            <strong>CSV Format</strong>
        </Card.Header>
        <Card.Body>
            <p className="small mb-2">Expected columns:</p>
            <pre className="small bg-white p-2 rounded mb-2">
                date,time,budget<br />
                01.01.2019,10:00,7<br />
                01.01.2019,11:00,0<br />
                01.01.2019,12:00,1<br />
            </pre>
            <ul className="small mb-0">
                <li><strong>date:</strong> DD.MM.YYYY format</li>
                <li><strong>time:</strong> HH:MM format</li>
                <li><strong>budget:</strong> Numeric value</li>
            </ul>
        </Card.Body>
    </Card>
);

export default BudgetUploadSection;
