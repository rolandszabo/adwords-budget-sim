import { Card, Row, Col, Form, Button, Spinner } from 'react-bootstrap';
import { TbPlayerPlay, TbX } from 'react-icons/tb';

const SimulationControls = ({
    histories,
    simulationHistoryId,
    setSimulationHistoryId,
    simulationStartDate,
    setSimulationStartDate,
    simulationEndDate,
    setSimulationEndDate,
    onRunSimulation,
    simulating
}) => {
    const handleClearDates = () => {
        setSimulationStartDate('');
        setSimulationEndDate('');
    };

    const handleStartDateChange = (e) => {
        const value = e.target.value;
        const start = new Date(value);
        const end = new Date(start);
        end.setMonth(end.getMonth() + 3);
        setSimulationStartDate(value);
        setSimulationEndDate(end.toISOString().slice(0, 10));
    };


    return (
        <Card className="mb-4 border">
            <Card.Header className="d-flex align-items-center bg-light">
                <TbPlayerPlay className="me-2 fs-4" />
                <h6 className="mb-0">Run Cost Simulation</h6>
            </Card.Header>
            <Card.Body>
                <Row className="align-items-end">
                    <Col md={12}>
                        <Form.Group>
                            <Form.Label>Select Budget History</Form.Label>
                            <Form.Select
                                value={simulationHistoryId}
                                onChange={(e) => setSimulationHistoryId(e.target.value)}
                                disabled={simulating || histories.length === 0}
                            >
                                <option value="">-- Select a history --</option>
                                {histories.map((h) => (
                                    <option key={h.history_id} value={h.history_id}>
                                        #{h.history_id} - {h.name || 'Unnamed'} ({h.start_date} to {h.end_date})
                                    </option>
                                ))}
                            </Form.Select>
                        </Form.Group>
                    </Col>
                </Row>

                {simulationHistoryId && (
                    <Row className="mt-3 align-items-end">
                        <Col md={4}>
                            <Form.Group>
                                <Form.Label>Start Date</Form.Label>
                                <Form.Control
                                    type="date"
                                    value={simulationStartDate}
                                    onChange={ handleStartDateChange }
                                    disabled={simulating}
                                />
                            </Form.Group>
                        </Col>
                        <Col className="mt-4 mt-md-2" md={4}>
                            <Form.Group>
                                <Form.Label>End Date</Form.Label>
                                <Form.Control
                                    type="date"
                                    value={simulationEndDate}
                                    onChange={(e) => setSimulationEndDate(e.target.value)}
                                    min={simulationStartDate}
                                    disabled={simulating || !simulationStartDate}
                                />
                            </Form.Group>
                        </Col>
                        <Col className="mt-4 mt-md-2" md={2}>
                            {(simulationStartDate || simulationEndDate) && (
                                <Button
                                    variant="outline-secondary"
                                    onClick={handleClearDates}
                                    disabled={simulating}
                                    className="w-100"
                                >
                                    <TbX className="me-1" />
                                    Clear Dates
                                </Button>
                            )}
                        </Col>
                        <Col className="mt-4 mt-md-2" md={2}>
                            <Button
                                variant="primary"
                                onClick={onRunSimulation}
                                disabled={simulating || !simulationHistoryId}
                                className="w-100"
                            >
                                {simulating ? (
                                    <>
                                        <Spinner animation="border" size="sm" className="me-2" />
                                        Running Simulation...
                                    </>
                                ) : (
                                    <>
                                        <TbPlayerPlay className="me-2" />
                                        Run Simulation
                                    </>
                                )}
                            </Button>
                        </Col>
                    </Row>
                )}

                <div className="mt-3">
                    <small>
                        You may choose a custom date range to filter the displayed results.<br />
                        This does not influence the simulation calculations.<br />
                        By default, the system automatically sets the end date to three months after the start date.<br />
                        <br />
                        The simulation will randomly generate ad costs following AdWords rules based on all the values:
                        daily cost ≤ 2× budget, monthly cost ≤ sum of daily max budgets.<br />
                    </small>
                </div>
            </Card.Body>
        </Card>
    );
};

export default SimulationControls;
