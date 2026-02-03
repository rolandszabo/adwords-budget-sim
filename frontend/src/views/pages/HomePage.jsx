import PageBreadcrumb from '@/components/PageBreadcrumb';
import {Container, Card, Row, Col, Table, Badge, Tab, Nav} from 'react-bootstrap';
import {
    TbDatabase,
    TbServer,
    TbApi,
    TbFolders,
    TbCode,
    TbArrowRight,
    TbBrandPhp,
    TbBrandReact,
    TbBrandDocker
} from 'react-icons/tb';

const HomePage = () => {
    return (
        <Container fluid>
            <PageBreadcrumb title="Google Ads Cost Simulator" subtitle="Architecture Documentation" />

            {/* Introduction */}
            <Card className="mb-4">
                <Card.Header>
                    <h5 className="mb-0">Project Overview</h5>
                </Card.Header>
                <Card.Body>
                    <p>
                        This application simulates AdWords campaign budget consumption. Users can upload budget history
                        data or create it manually, and the system will randomly generate ad costs following Google AdWords rules:
                    </p>
                    <ul>
                        <li>Daily cumulated cost cannot exceed <strong>2x the current budget</strong></li>
                        <li>Monthly cumulated cost cannot exceed the <strong>sum of maximum daily budgets</strong></li>
                        <li>Costs are generated randomly, <strong>at most 10 times per day</strong></li>
                        <li>Budget <strong>persists until explicitly changed</strong> (carries forward across days)</li>
                        <li>Setting budget to <strong>0 pauses</strong> the campaign</li>
                    </ul>
                </Card.Body>
            </Card>

            <Tab.Container defaultActiveKey="backend">
                <Card className="mb-4">
                    <Card.Header>
                        <Nav variant="tabs">
                            <Nav.Item>
                                <Nav.Link eventKey="backend">
                                    <TbBrandPhp className="me-1" /> PHP / API
                                </Nav.Link>
                            </Nav.Item>
                            <Nav.Item>
                                <Nav.Link eventKey="frontend">
                                    <TbBrandReact className="me-1" /> React.js Frontend
                                </Nav.Link>
                            </Nav.Item>
                            <Nav.Item>
                                <Nav.Link eventKey="docker">
                                    <TbBrandDocker className="me-1" /> Docker
                                </Nav.Link>
                            </Nav.Item>
                        </Nav>
                    </Card.Header>
                    <Card.Body>
                        <Tab.Content>
                            <Tab.Pane eventKey="backend">
                                <BackendDocumentation />
                            </Tab.Pane>
                            <Tab.Pane eventKey="frontend">
                                <FrontendDocumentation />
                            </Tab.Pane>
                            <Tab.Pane eventKey="docker">
                                <DockerDocumentation />
                            </Tab.Pane>
                        </Tab.Content>
                    </Card.Body>
                </Card>
            </Tab.Container>
        </Container>
    );
};

const BackendDocumentation = () => (
    <>
        {/* Architecture Overview */}
        <Card className="mb-4 border">
            <Card.Header className="d-flex align-items-center bg-light">
                <TbFolders className="me-2 fs-4" />
                <h5 className="mb-0">Domain-Driven Design Architecture</h5>
            </Card.Header>
            <Card.Body>
                <p>The backend follows <strong>DDD (Domain-Driven Design)</strong> principles with clear layer separation:
                </p>

                <Row>
                    <Col md={6} lg={3} className="mb-3">
                        <Card className="h-100 border-primary">
                            <Card.Header className="bg-primary text-white">
                                <strong>Domain Layer</strong>
                            </Card.Header>
                            <Card.Body>
                                <p className="small text-muted mb-2">Core business logic, no external dependencies</p>
                                <code className="d-block small">src/Domain/</code>
                                <ul className="small mt-2 mb-0">
                                    <li><strong>Entity/</strong> - BudgetHistory, BudgetHistoryValue</li>
                                    <li><strong>ValueObject/</strong> - Money, DateRange</li>
                                    <li><strong>Repository/</strong> - Interfaces (contracts)</li>
                                </ul>
                            </Card.Body>
                        </Card>
                    </Col>
                    <Col md={6} lg={3} className="mb-3">
                        <Card className="h-100 border-success">
                            <Card.Header className="bg-success text-white">
                                <strong>Services Layer</strong>
                            </Card.Header>
                            <Card.Body>
                                <p className="small text-muted mb-2">Business logic, simulation & parsing</p>
                                <code className="d-block small">src/Services/</code>
                                <ul className="small mt-2 mb-0">
                                    <li><strong>BudgetSimulator.php</strong> - Simulation engine</li>
                                    <li><strong>BudgetHistoryService.php</strong> - History CRUD</li>
                                    <li><strong>CsvParserService.php</strong> - CSV parsing</li>
                                    <li><strong>BudgetHistoryParser.php</strong> - Budget change parsing</li>
                                </ul>
                            </Card.Body>
                        </Card>
                    </Col>
                    <Col md={6} lg={3} className="mb-3">
                        <Card className="h-100 border-warning">
                            <Card.Header className="bg-warning">
                                <strong>Infrastructure Layer</strong>
                            </Card.Header>
                            <Card.Body>
                                <p className="small text-muted mb-2">External concerns & implementations</p>
                                <code className="d-block small">src/Infrastructure/</code>
                                <ul className="small mt-2 mb-0">
                                    <li><strong>Http/</strong> - Controllers, Router, Kernel</li>
                                    <li><strong>Persistence/</strong> - MySQL Repository</li>
                                </ul>
                            </Card.Body>
                        </Card>
                    </Col>
                    <Col md={6} lg={3} className="mb-3">
                        <Card className="h-100 border-info">
                            <Card.Header className="bg-info text-white">
                                <strong>Core / Models</strong>
                            </Card.Header>
                            <Card.Body>
                                <p className="small text-muted mb-2">Shared utilities & data models</p>
                                <code className="d-block small">src/Core/ & src/Models/</code>
                                <ul className="small mt-2 mb-0">
                                    <li><strong>Database.php</strong> - PDO wrapper</li>
                                    <li><strong>QueryBuilder.php</strong> - SQL builder</li>
                                    <li><strong>BudgetChange, CostEvent, DailyReport</strong></li>
                                </ul>
                            </Card.Body>
                        </Card>
                    </Col>
                </Row>
            </Card.Body>
        </Card>

        {/* Simulation Engine */}
        <Card className="mb-4 border">
            <Card.Header className="d-flex align-items-center bg-light">
                <TbCode className="me-2 fs-4" />
                <h5 className="mb-0">Simulation Engine</h5>
            </Card.Header>
            <Card.Body>
                <p>The <code>BudgetSimulator</code> service handles the core simulation logic:</p>
                <Row>
                    <Col md={6} className="mb-3">
                        <h6>How It Works</h6>
                        <ol className="small">
                            <li>Receives sorted budget history (date, time, amount)</li>
                            <li>Pre-calculates <strong>monthly budget limits</strong> (sum of max daily budgets per month)
                            </li>
                            <li>For each day, generates <strong>0-10 random cost events</strong></li>
                            <li>Each cost is capped by <code>min(remainingDaily, remainingMonthly)</code></li>
                            <li>Budget at any moment = last budget change before that time</li>
                        </ol>
                    </Col>
                    <Col md={6} className="mb-3">
                        <h6>Key Models</h6>
                        <Table size="sm" bordered>
                            <tbody>
                                <tr>
                                    <td><code>BudgetChange</code></td>
                                    <td>Input: date/time + budget amount</td>
                                </tr>
                                <tr>
                                    <td><code>CostEvent</code></td>
                                    <td>Output: generated cost with timestamp</td>
                                </tr>
                                <tr>
                                    <td><code>DailyReport</code></td>
                                    <td>Output: date, max budget, total costs</td>
                                </tr>
                            </tbody>
                        </Table>
                        <h6>Constants</h6>
                        <Table size="sm" bordered>
                            <tbody>
                                <tr>
                                    <td><code>MAX_COST_EVENTS_PER_DAY</code></td>
                                    <td>10</td>
                                </tr>
                                <tr>
                                    <td><code>DAILY_BUDGET_MULTIPLIER</code></td>
                                    <td>2</td>
                                </tr>
                            </tbody>
                        </Table>
                    </Col>
                </Row>
            </Card.Body>
        </Card>

        {/* Request Flow */}
        <Card className="mb-4 border">
            <Card.Header className="d-flex align-items-center bg-light">
                <TbArrowRight className="me-2 fs-4" />
                <h5 className="mb-0">Request Flow</h5>
            </Card.Header>
            <Card.Body>
                <div className="d-flex align-items-center justify-content-center flex-wrap gap-2 py-3">
                    <Badge bg="secondary" className="p-2 fs-6">HTTP Request</Badge>
                    <TbArrowRight className="fs-4" />
                    <Badge bg="dark" className="p-2 fs-6">Kernel</Badge>
                    <TbArrowRight className="fs-4" />
                    <Badge bg="warning" className="p-2 fs-6 text-dark">Router</Badge>
                    <TbArrowRight className="fs-4" />
                    <Badge bg="info" className="p-2 fs-6">Controller</Badge>
                    <TbArrowRight className="fs-4" />
                    <Badge bg="success" className="p-2 fs-6">Service</Badge>
                    <TbArrowRight className="fs-4" />
                    <Badge bg="primary" className="p-2 fs-6">Repository</Badge>
                    <TbArrowRight className="fs-4" />
                    <Badge bg="danger" className="p-2 fs-6">Database</Badge>
                </div>
                <hr />
                <Row className="text-center small">
                    <Col><strong>Entry Point</strong><br />index.php</Col>
                    <Col><strong>Bootstrap</strong><br />Kernel.php</Col>
                    <Col><strong>Routing</strong><br />Router.php</Col>
                    <Col><strong>HTTP</strong><br />*Controller.php</Col>
                    <Col><strong>Business Logic</strong><br />*Service.php</Col>
                    <Col><strong>Data Access</strong><br />*Repository.php</Col>
                    <Col><strong>Storage</strong><br />MySQL</Col>
                </Row>
            </Card.Body>
        </Card>

        {/* API Endpoints */}
        <Card className="mb-4 border">
            <Card.Header className="d-flex align-items-center bg-light">
                <TbApi className="me-2 fs-4" />
                <h5 className="mb-0">API Endpoints</h5>
            </Card.Header>
            <Card.Body>
                <Table striped bordered hover responsive>
                    <thead>
                        <tr>
                            <th>Method</th>
                            <th>Endpoint</th>
                            <th>Description</th>
                            <th>Controller Action</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr>
                            <td><Badge bg="success">GET</Badge></td>
                            <td><code>/api/health</code></td>
                            <td>Health check endpoint</td>
                            <td>HealthController::check()</td>
                        </tr>
                        <tr>
                            <td><Badge bg="success">GET</Badge></td>
                            <td><code>/api/budget-history</code></td>
                            <td>List all budget histories</td>
                            <td>BudgetHistoryController::index()</td>
                        </tr>
                        <tr>
                            <td><Badge bg="success">GET</Badge></td>
                            <td><code>/api/budget-history/{'{id}'}</code></td>
                            <td>Get single budget history</td>
                            <td>BudgetHistoryController::show()</td>
                        </tr>
                        <tr>
                            <td><Badge bg="success">GET</Badge></td>
                            <td><code>/api/budget-history/{'{id}'}/values</code></td>
                            <td>Get values for a history</td>
                            <td>BudgetHistoryController::values()</td>
                        </tr>
                        <tr>
                            <td><Badge bg="primary">POST</Badge></td>
                            <td><code>/api/budget-history</code></td>
                            <td>Create new budget history (JSON or CSV data)</td>
                            <td>BudgetHistoryController::store()</td>
                        </tr>
                        <tr>
                            <td><Badge bg="primary">POST</Badge></td>
                            <td><code>/api/budget-history/upload</code></td>
                            <td>Upload CSV file (multipart/form-data)</td>
                            <td>BudgetHistoryController::upload()</td>
                        </tr>
                        <tr>
                            <td><Badge bg="danger">DELETE</Badge></td>
                            <td><code>/api/budget-history/{'{id}'}</code></td>
                            <td>Delete budget history and its values</td>
                            <td>BudgetHistoryController::destroy()</td>
                        </tr>
                        <tr>
                            <td><Badge bg="primary">POST</Badge></td>
                            <td><code>/api/simulate</code></td>
                            <td>Run budget simulation (optional <code>startDate</code>, <code>endDate</code>)</td>
                            <td>SimulationController::simulate()</td>
                        </tr>
                    </tbody>
                </Table>
            </Card.Body>
        </Card>

        {/* Database Schema */}
        <Card className="mb-4 border">
            <Card.Header className="d-flex align-items-center bg-light">
                <TbDatabase className="me-2 fs-4" />
                <h5 className="mb-0">Database Schema</h5>
            </Card.Header>
            <Card.Body>
                <Row>
                    <Col md={6} className="mb-3">
                        <Card>
                            <Card.Header><strong>budget_history</strong></Card.Header>
                            <Card.Body className="p-0">
                                <Table className="mb-0" size="sm">
                                    <thead>
                                        <tr>
                                            <th>Column</th>
                                            <th>Type</th>
                                            <th>Description</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        <tr>
                                            <td>history_id</td>
                                            <td>INT (PK)</td>
                                            <td>Primary key</td>
                                        </tr>
                                        <tr>
                                            <td>name</td>
                                            <td>VARCHAR(255)</td>
                                            <td>Optional label</td>
                                        </tr>
                                        <tr>
                                            <td>start_date</td>
                                            <td>DATE</td>
                                            <td>Simulation start</td>
                                        </tr>
                                        <tr>
                                            <td>end_date</td>
                                            <td>DATE</td>
                                            <td>Simulation end</td>
                                        </tr>
                                        <tr>
                                            <td>created_at</td>
                                            <td>TIMESTAMP</td>
                                            <td>Creation time</td>
                                        </tr>
                                        <tr>
                                            <td>updated_at</td>
                                            <td>TIMESTAMP</td>
                                            <td>Last update</td>
                                        </tr>
                                    </tbody>
                                </Table>
                            </Card.Body>
                        </Card>
                    </Col>
                    <Col md={6} className="mb-3">
                        <Card>
                            <Card.Header><strong>budget_history_values</strong></Card.Header>
                            <Card.Body className="p-0">
                                <Table className="mb-0" size="sm">
                                    <thead>
                                        <tr>
                                            <th>Column</th>
                                            <th>Type</th>
                                            <th>Description</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        <tr>
                                            <td>value_id</td>
                                            <td>INT (PK)</td>
                                            <td>Primary key</td>
                                        </tr>
                                        <tr>
                                            <td>budget_history_id</td>
                                            <td>INT (FK)</td>
                                            <td>References budget_history</td>
                                        </tr>
                                        <tr>
                                            <td>change_datetime</td>
                                            <td>DATETIME</td>
                                            <td>When budget changed</td>
                                        </tr>
                                        <tr>
                                            <td>budget_amount</td>
                                            <td>DECIMAL(10,2)</td>
                                            <td>Budget value</td>
                                        </tr>
                                        <tr>
                                            <td>created_at</td>
                                            <td>TIMESTAMP</td>
                                            <td>Creation time</td>
                                        </tr>
                                    </tbody>
                                </Table>
                            </Card.Body>
                        </Card>
                    </Col>
                </Row>
                <div className="text-center mt-2">
                    <code>budget_history (1) ────&lt; (many) budget_history_values</code>
                    <p className="small text-muted mt-1">Foreign key with ON DELETE CASCADE</p>
                </div>
            </Card.Body>
        </Card>

        {/* DDD Patterns & Database Operations */}
        <Row>
            <Col lg={6}>
                <Card className="mb-4 border">
                    <Card.Header className="d-flex align-items-center bg-light">
                        <TbCode className="me-2 fs-4" />
                        <h5 className="mb-0">DDD Patterns Used</h5>
                    </Card.Header>
                    <Card.Body>
                        <Row>
                            <Col sm={6} className="mb-3">
                                <h6>Entity</h6>
                                <p className="small text-muted mb-1">Objects with identity</p>
                                <code className="small">BudgetHistory, BudgetHistoryValue</code>
                            </Col>
                            <Col sm={6} className="mb-3">
                                <h6>Value Object</h6>
                                <p className="small text-muted mb-1">Immutable by attributes</p>
                                <code className="small">Money, DateRange</code>
                            </Col>
                            <Col sm={6} className="mb-3">
                                <h6>Repository</h6>
                                <p className="small text-muted mb-1">Data access abstraction</p>
                                <code className="small">BudgetHistoryRepositoryInterface</code>
                            </Col>
                            <Col sm={6} className="mb-3">
                                <h6>Service Layer</h6>
                                <p className="small text-muted mb-1">Orchestrates use cases</p>
                                <code className="small">BudgetHistoryService, CsvParserService</code>
                            </Col>
                            <Col sm={6} className="mb-3">
                                <h6>Simulation Models</h6>
                                <p className="small text-muted mb-1">Data models for simulation</p>
                                <code className="small">BudgetChange, CostEvent, DailyReport</code>
                            </Col>
                            <Col sm={6} className="mb-3">
                                <h6>Dependency Inversion</h6>
                                <p className="small text-muted mb-1">Domain defines, Infra implements</p>
                                <code className="small">Interface &rarr; MySQLRepository</code>
                            </Col>
                        </Row>
                    </Card.Body>
                </Card>
            </Col>
            <Col lg={6}>
                <Card className="mb-4 border">
                    <Card.Header className="d-flex align-items-center bg-light">
                        <TbServer className="me-2 fs-4" />
                        <h5 className="mb-0">Database Operations</h5>
                    </Card.Header>
                    <Card.Body>
                        <p className="small">All queries use <strong>prepared statements</strong> with parameter binding (SQL injection protection).
                        </p>
                        <Table striped bordered size="sm">
                            <thead>
                                <tr>
                                    <th>Operation</th>
                                    <th>Method</th>
                                </tr>
                            </thead>
                            <tbody>
                                <tr>
                                    <td><Badge bg="success">SELECT</Badge></td>
                                    <td>
                                        <code>$db-&gt;select(['table' =&gt; '...', 'where' =&gt; '...', 'binds' =&gt; [...]])</code>
                                    </td>
                                </tr>
                                <tr>
                                    <td><Badge bg="primary">INSERT</Badge></td>
                                    <td><code>$db-&gt;insert(['table' =&gt; '...'], ['col' =&gt; 'val'])</code></td>
                                </tr>
                                <tr>
                                    <td><Badge bg="warning" className="text-dark">UPDATE</Badge></td>
                                    <td><code>$db-&gt;update(['table' =&gt; '...', 'where' =&gt; '...'], [...])</code>
                                    </td>
                                </tr>
                                <tr>
                                    <td><Badge bg="danger">DELETE</Badge></td>
                                    <td>
                                        <code>$db-&gt;delete(['table' =&gt; '...', 'where' =&gt; '...', 'binds' =&gt; [...]])</code>
                                    </td>
                                </tr>
                            </tbody>
                        </Table>
                    </Card.Body>
                </Card>
            </Col>
        </Row>

        {/* File Structure */}
        <Card className="mb-4 border">
            <Card.Header className="d-flex align-items-center bg-light">
                <TbFolders className="me-2 fs-4" />
                <h5 className="mb-0">Backend File Structure</h5>
            </Card.Header>
            <Card.Body>
                <pre className="bg-dark text-light p-3 rounded small">{`backend/
├── index.php                     # Entry point
├── config.php                    # Database configuration
├── autoload.php                  # PSR-4 autoloader
├── database/
│   └── schema.sql                # Database schema
└── src/
    ├── Domain/                   # Business logic (no dependencies)
    │   ├── Entity/
    │   │   ├── BudgetHistory.php
    │   │   └── BudgetHistoryValue.php
    │   ├── ValueObject/
    │   │   ├── Money.php
    │   │   └── DateRange.php
    │   └── Repository/
    │       └── BudgetHistoryRepositoryInterface.php
    ├── Infrastructure/           # External concerns
    │   ├── Http/
    │   │   ├── Kernel.php
    │   │   ├── Router/
    │   │   │   └── Router.php
    │   │   └── Controller/
    │   │       ├── AbstractController.php
    │   │       ├── BudgetHistoryController.php
    │   │       ├── HealthController.php
    │   │       └── SimulationController.php
    │   └── Persistence/
    │       └── MySQLBudgetHistoryRepository.php
    ├── Services/                 # Business services & simulation
    │   ├── BudgetSimulator.php
    │   ├── BudgetHistoryService.php
    │   ├── BudgetHistoryParser.php
    │   └── CsvParserService.php
    ├── Models/                   # Simulation models
    │   ├── BudgetChange.php
    │   ├── CostEvent.php
    │   └── DailyReport.php
    └── Core/                     # Shared utilities
        ├── Database.php
        └── QueryBuilder.php`}</pre>
            </Card.Body>
        </Card>
    </>
);

const FrontendDocumentation = () => (
    <>
        {/* Tech Stack */}
        <Card className="mb-4 border">
            <Card.Header className="d-flex align-items-center bg-light">
                <TbCode className="me-2 fs-4" />
                <h5 className="mb-0">Technology Stack</h5>
            </Card.Header>
            <Card.Body>
                <Row>
                    <Col md={3} className="mb-3">
                        <Card className="h-100 border-info">
                            <Card.Header className="bg-info text-white"><strong>React 19</strong></Card.Header>
                            <Card.Body>
                                <ul className="small mb-0">
                                    <li>Functional components</li>
                                    <li>Hooks (useState, useEffect)</li>
                                    <li>Lazy loading with Suspense</li>
                                </ul>
                            </Card.Body>
                        </Card>
                    </Col>
                    <Col md={3} className="mb-3">
                        <Card className="h-100 border-primary">
                            <Card.Header className="bg-primary text-white"><strong>Vite</strong></Card.Header>
                            <Card.Body>
                                <ul className="small mb-0">
                                    <li>Fast HMR dev server</li>
                                    <li>Path alias (@/ = src/)</li>
                                    <li>ESBuild bundling</li>
                                </ul>
                            </Card.Body>
                        </Card>
                    </Col>
                    <Col md={3} className="mb-3">
                        <Card className="h-100 border-success">
                            <Card.Header className="bg-success text-white"><strong>Bootstrap 5</strong></Card.Header>
                            <Card.Body>
                                <ul className="small mb-0">
                                    <li>React-Bootstrap components</li>
                                    <li>Responsive grid system</li>
                                    <li>Tabs, Cards, Tables, Badges</li>
                                </ul>
                            </Card.Body>
                        </Card>
                    </Col>
                    <Col md={3} className="mb-3">
                        <Card className="h-100 border-warning">
                            <Card.Header className="bg-warning"><strong>Libraries</strong></Card.Header>
                            <Card.Body>
                                <ul className="small mb-0">
                                    <li>react-router (routing)</li>
                                    <li>react-dropzone (file upload)</li>
                                    <li>react-icons (Tabler icons)</li>
                                </ul>
                            </Card.Body>
                        </Card>
                    </Col>
                </Row>
            </Card.Body>
        </Card>

        {/* Pages & Components */}
        <Card className="mb-4 border">
            <Card.Header className="d-flex align-items-center bg-light">
                <TbFolders className="me-2 fs-4" />
                <h5 className="mb-0">Pages & Components</h5>
            </Card.Header>
            <Card.Body>
                <Row>
                    <Col md={6} className="mb-3">
                        <h6>Pages</h6>
                        <Table size="sm" bordered>
                            <thead>
                                <tr>
                                    <th>Route</th>
                                    <th>Page</th>
                                    <th>Description</th>
                                </tr>
                            </thead>
                            <tbody>
                                <tr>
                                    <td><code>/</code></td>
                                    <td>HomePage</td>
                                    <td>Architecture documentation (this page)</td>
                                </tr>
                                <tr>
                                    <td><code>/budget-history</code></td>
                                    <td>BudgetHistory</td>
                                    <td>Main application page with 4 tabs</td>
                                </tr>
                            </tbody>
                        </Table>
                    </Col>
                    <Col md={6} className="mb-3">
                        <h6>Budget History Tabs</h6>
                        <Table size="sm" bordered>
                            <thead>
                                <tr>
                                    <th>Tab</th>
                                    <th>Description</th>
                                </tr>
                            </thead>
                            <tbody>
                                <tr>
                                    <td><Badge bg="info">Manual Input</Badge></td>
                                    <td>Create/edit budget entries with date, time, budget fields</td>
                                </tr>
                                <tr>
                                    <td><Badge bg="primary">CSV Upload</Badge></td>
                                    <td>Upload CSV files (DD.MM.YYYY format)</td>
                                </tr>
                                <tr>
                                    <td><Badge bg="secondary">Manage</Badge></td>
                                    <td>View, edit, delete saved histories</td>
                                </tr>
                                <tr>
                                    <td><Badge bg="success">Simulation</Badge></td>
                                    <td>Select history, pick date range, run simulation, view costs & daily report</td>
                                </tr>
                            </tbody>
                        </Table>
                    </Col>
                </Row>
            </Card.Body>
        </Card>

        {/* Component Architecture */}
        <Card className="mb-4 border">
            <Card.Header className="d-flex align-items-center bg-light">
                <TbArrowRight className="me-2 fs-4" />
                <h5 className="mb-0">Component Architecture</h5>
            </Card.Header>
            <Card.Body>
                <p>The Budget History page is split into focused, reusable components:</p>
                <Table striped bordered size="sm">
                    <thead>
                        <tr>
                            <th>Component</th>
                            <th>Responsibility</th>
                            <th>Key Props</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr>
                            <td><code>ManualInputSection</code></td>
                            <td>Form for creating/editing budget entries</td>
                            <td>onSave, editData, onCancelEdit</td>
                        </tr>
                        <tr>
                            <td><code>BudgetUploadSection</code></td>
                            <td>CSV file upload with format guide</td>
                            <td>files, onUpload, uploading</td>
                        </tr>
                        <tr>
                            <td><code>BudgetHistoriesList</code></td>
                            <td>Table of saved histories with actions</td>
                            <td>histories, onView, onEdit, onDelete</td>
                        </tr>
                        <tr>
                            <td><code>BudgetValuesPanel</code></td>
                            <td>Display values for selected history</td>
                            <td>selectedHistory, values</td>
                        </tr>
                        <tr>
                            <td><code>SimulationControls</code></td>
                            <td>History selector, date range picker, and run button</td>
                            <td>histories, onRunSimulation, startDate, endDate</td>
                        </tr>
                        <tr>
                            <td><code>CostsGeneratedPanel</code></td>
                            <td>Display generated cost events grouped by date</td>
                            <td>costs</td>
                        </tr>
                        <tr>
                            <td><code>CostsGeneratedTextPanel</code></td>
                            <td>Preformatted text output of simulation costs</td>
                            <td>costText</td>
                        </tr>
                        <tr>
                            <td><code>DailyHistoryReport</code></td>
                            <td>Daily report table with totals</td>
                            <td>dailyReports</td>
                        </tr>
                    </tbody>
                </Table>
            </Card.Body>
        </Card>

        {/* Data Flow */}
        <Card className="mb-4 border">
            <Card.Header className="d-flex align-items-center bg-light">
                <TbArrowRight className="me-2 fs-4" />
                <h5 className="mb-0">Data Flow</h5>
            </Card.Header>
            <Card.Body>
                <div className="d-flex align-items-center justify-content-center flex-wrap gap-2 py-3">
                    <Badge bg="secondary" className="p-2 fs-6">User Action</Badge>
                    <TbArrowRight className="fs-4" />
                    <Badge bg="info" className="p-2 fs-6">Component</Badge>
                    <TbArrowRight className="fs-4" />
                    <Badge bg="warning" className="p-2 fs-6 text-dark">fetch()</Badge>
                    <TbArrowRight className="fs-4" />
                    <Badge bg="dark" className="p-2 fs-6">/api/*</Badge>
                    <TbArrowRight className="fs-4" />
                    <Badge bg="success" className="p-2 fs-6">setState()</Badge>
                    <TbArrowRight className="fs-4" />
                    <Badge bg="primary" className="p-2 fs-6">Re-render</Badge>
                </div>
                <p className="small text-muted text-center mb-0">
                    State is lifted to BudgetHistoryPage and passed down via props. No external state management library is used.
                </p>
            </Card.Body>
        </Card>

        {/* File Structure */}
        <Card className="mb-4 border">
            <Card.Header className="d-flex align-items-center bg-light">
                <TbFolders className="me-2 fs-4" />
                <h5 className="mb-0">Frontend File Structure</h5>
            </Card.Header>
            <Card.Body>
                <pre className="bg-dark text-light p-3 rounded small">{`frontend/src/
├── main.jsx                          # App entry point
├── App.jsx                           # Router setup with Suspense
├── routes/
│   └── index.jsx                     # Route definitions (lazy loaded)
├── views/pages/
│   ├── HomePage.jsx                  # Documentation page (this page)
│   └── BudgetHistory/                # Budget History feature
│       ├── BudgetHistory.jsx         # Main page (state & logic)
│       ├── ManualInputSection.jsx    # Manual entry form
│       ├── BudgetUploadSection.jsx   # CSV upload section
│       ├── BudgetHistoriesList.jsx   # Histories table
│       ├── BudgetValuesPanel.jsx     # Values display panel
│       ├── SimulationControls.jsx    # History selector + date range picker
│       ├── CostsGeneratedPanel.jsx   # Cost events display (table)
│       ├── CostsGeneratedTextPanel.jsx # Cost events display (text)
│       └── DailyHistoryReport.jsx    # Daily report table
├── components/                       # Shared/reusable components
│   ├── AppWrapper.jsx                # App wrapper with context providers
│   ├── FileUploader.jsx              # Drag & drop file uploader
│   ├── FileExtensionWithPreview.jsx  # File extension badge with preview
│   ├── PageBreadcrumb.jsx            # Page header breadcrumb
│   ├── PageMetaData.jsx              # HTML meta tags
│   ├── Loader.jsx                    # Loading spinner
│   └── Spinner.jsx                   # Spinner component
├── layouts/                          # App layout (sidenav, topbar)
│   ├── MainLayout.jsx
│   ├── VerticalLayout.jsx
│   └── components/
│       ├── data.js                   # Menu items configuration
│       ├── sidenav/                  # Side navigation
│       ├── topbar/                   # Top bar
│       └── footer/                   # Footer
├── context/                          # React contexts
│   ├── useLayoutContext.jsx          # Layout state (sidebar, theme)
│   └── useNotificationContext.jsx    # Toast notifications
├── helpers/                          # Utility functions
│   ├── index.js                      # App constants (currency, name)
│   ├── file.js                       # formatBytes, getFileExtension
│   ├── layout.js                     # Layout helpers
│   └── debounce.js                   # Debounce utility
└── assets/                           # Static assets (SCSS themes)`}</pre>
            </Card.Body>
        </Card>
    </>
);

const DockerDocumentation = () => (
    <>
        <Card className="mb-4 border">
            <Card.Header className="d-flex align-items-center bg-light">
                <TbBrandDocker className="me-2 fs-4" />
                <h5 className="mb-0">Container Architecture</h5>
            </Card.Header>
            <Card.Body>
                <p>The application runs as <strong>4 Docker containers</strong> orchestrated with Docker Compose:</p>
                <Row>
                    <Col md={6} lg={3} className="mb-3">
                        <Card className="h-100 border-success">
                            <Card.Header className="bg-success text-white">
                                <strong>nginx</strong>
                                <Badge bg="light" text="dark" className="ms-2">:80</Badge>
                            </Card.Header>
                            <Card.Body>
                                <p className="small text-muted mb-2">Reverse proxy & web server</p>
                                <ul className="small mb-0">
                                    <li>Routes <code>/api/*</code> to PHP-FPM</li>
                                    <li>Proxies <code>/*</code> to Vite</li>
                                    <li>WebSocket support for HMR</li>
                                    <li>Image: <code>nginx:alpine</code></li>
                                </ul>
                            </Card.Body>
                        </Card>
                    </Col>
                    <Col md={6} lg={3} className="mb-3">
                        <Card className="h-100 border-primary">
                            <Card.Header className="bg-primary text-white">
                                <strong>php</strong>
                                <Badge bg="light" text="dark" className="ms-2">:9000</Badge>
                            </Card.Header>
                            <Card.Body>
                                <p className="small text-muted mb-2">PHP-FPM application server</p>
                                <ul className="small mb-0">
                                    <li>PHP 8.3 FPM Alpine</li>
                                    <li>PDO + PDO_MySQL extensions</li>
                                    <li>Mounts <code>./backend</code></li>
                                    <li>Custom Dockerfile</li>
                                </ul>
                            </Card.Body>
                        </Card>
                    </Col>
                    <Col md={6} lg={3} className="mb-3">
                        <Card className="h-100 border-warning">
                            <Card.Header className="bg-warning">
                                <strong>mysql</strong>
                                <Badge bg="light" text="dark" className="ms-2">:3306</Badge>
                            </Card.Header>
                            <Card.Body>
                                <p className="small text-muted mb-2">Database server</p>
                                <ul className="small mb-0">
                                    <li>MySQL 8.0</li>
                                    <li>Auto-initializes schema</li>
                                    <li>Persistent volume</li>
                                    <li>DB: <code>adwords_budget</code></li>
                                </ul>
                            </Card.Body>
                        </Card>
                    </Col>
                    <Col md={6} lg={3} className="mb-3">
                        <Card className="h-100 border-info">
                            <Card.Header className="bg-info text-white">
                                <strong>vite</strong>
                                <Badge bg="light" text="dark" className="ms-2">:5173</Badge>
                            </Card.Header>
                            <Card.Body>
                                <p className="small text-muted mb-2">Frontend dev server</p>
                                <ul className="small mb-0">
                                    <li>Node.js 20 Alpine</li>
                                    <li>Auto npm install + dev</li>
                                    <li>Hot Module Replacement</li>
                                    <li>Mounts <code>./frontend</code></li>
                                </ul>
                            </Card.Body>
                        </Card>
                    </Col>
                </Row>
            </Card.Body>
        </Card>

        <Card className="mb-4 border">
            <Card.Header className="d-flex align-items-center bg-light">
                <TbArrowRight className="me-2 fs-4" />
                <h5 className="mb-0">Network Flow</h5>
            </Card.Header>
            <Card.Body>
                <div className="d-flex align-items-center justify-content-center flex-wrap gap-2 py-3">
                    <Badge bg="secondary" className="p-2 fs-6">Browser :80</Badge>
                    <TbArrowRight className="fs-4" />
                    <Badge bg="success" className="p-2 fs-6">nginx</Badge>
                    <TbArrowRight className="fs-4" />
                    <div className="text-center">
                        <Badge bg="primary" className="p-2 fs-6 d-block mb-1">/api/* &rarr; php:9000</Badge>
                        <Badge bg="info" className="p-2 fs-6 d-block">/* &rarr; vite:5173</Badge>
                    </div>
                </div>
                <p className="small text-muted text-center mb-0">
                    All containers share a bridge network (<code>app-network</code>). The user only accesses port <strong>80</strong>.
                </p>
            </Card.Body>
        </Card>

        {/* Configuration Files */}
        <Card className="mb-4 border">
            <Card.Header className="d-flex align-items-center bg-light">
                <TbFolders className="me-2 fs-4" />
                <h5 className="mb-0">Configuration Files</h5>
            </Card.Header>
            <Card.Body>
                <Row>
                    <Col md={6} className="mb-3">
                        <h6>docker-compose.yml</h6>
                        <pre className="bg-dark text-light p-3 rounded small">{`services:
  nginx:     # Reverse proxy (:80)
  php:       # PHP-FPM (:9000)
  mysql:     # Database (:3306)
  vite:      # Dev server (:5173)

networks:
  app-network:
    driver: bridge

volumes:
  mysql-data:  # Persistent DB storage`}</pre>
                    </Col>
                    <Col md={6} className="mb-3">
                        <h6>containers/php/Dockerfile</h6>
                        <pre className="bg-dark text-light p-3 rounded small">{`FROM php:8.3-fpm-alpine

RUN docker-php-ext-install pdo pdo_mysql

WORKDIR /var/www/backend

EXPOSE 9000

CMD ["php-fpm"]`}</pre>
                    </Col>
                </Row>

                <h6>containers/nginx/default.conf</h6>
                <pre className="bg-dark text-light p-3 rounded small">{`server {
    listen 80;

    # API requests → PHP-FPM
    location /api {
        fastcgi_pass php:9000;
        fastcgi_param SCRIPT_FILENAME
            /var/www/backend/index.php;
        ...
    }

    # Everything else → Vite dev server
    location / {
        proxy_pass http://vite:5173;
        # WebSocket support for HMR
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
        ...
    }
}`}</pre>
            </Card.Body>
        </Card>

        {/* Quick Start */}
        <Card className="mb-4 border">
            <Card.Header className="d-flex align-items-center bg-light">
                <TbServer className="me-2 fs-4" />
                <h5 className="mb-0">Quick Start</h5>
            </Card.Header>
            <Card.Body>
                <pre className="bg-dark text-light p-3 rounded small">{`# Start all containers
docker compose up -d

# Access the application
open http://localhost

# View logs
docker compose logs -f

# Stop all containers
docker compose down

# Reset database (removes volume)
docker compose down -v`}</pre>
                <Row className="mt-3">
                    <Col md={4}>
                        <h6 className="small"><strong>MySQL Credentials</strong></h6>
                        <Table size="sm" bordered className="small">
                            <tbody>
                                <tr>
                                    <td>Host</td>
                                    <td><code>mysql</code></td>
                                </tr>
                                <tr>
                                    <td>Database</td>
                                    <td><code>adwords_budget</code></td>
                                </tr>
                                <tr>
                                    <td>User</td>
                                    <td><code>app</code></td>
                                </tr>
                                <tr>
                                    <td>Password</td>
                                    <td><code>secret</code></td>
                                </tr>
                                <tr>
                                    <td>Port</td>
                                    <td><code>3306</code></td>
                                </tr>
                            </tbody>
                        </Table>
                    </Col>
                    <Col md={8}>
                        <h6 className="small"><strong>Volume Mounts</strong></h6>
                        <Table size="sm" bordered className="small">
                            <thead>
                                <tr>
                                    <th>Host Path</th>
                                    <th>Container Path</th>
                                    <th>Service</th>
                                </tr>
                            </thead>
                            <tbody>
                                <tr>
                                    <td><code>./backend</code></td>
                                    <td><code>/var/www/backend</code></td>
                                    <td>nginx, php</td>
                                </tr>
                                <tr>
                                    <td><code>./frontend/dist</code></td>
                                    <td><code>/var/www/frontend</code></td>
                                    <td>nginx</td>
                                </tr>
                                <tr>
                                    <td><code>./frontend</code></td>
                                    <td><code>/app</code></td>
                                    <td>vite</td>
                                </tr>
                                <tr>
                                    <td><code>./containers/nginx/default.conf</code></td>
                                    <td><code>/etc/nginx/conf.d/default.conf</code></td>
                                    <td>nginx</td>
                                </tr>
                                <tr>
                                    <td><code>./backend/database/schema.sql</code></td>
                                    <td><code>/docker-entrypoint-initdb.d/</code></td>
                                    <td>mysql</td>
                                </tr>
                            </tbody>
                        </Table>
                    </Col>
                </Row>
            </Card.Body>
        </Card>

        {/* Docker File Structure */}
        <Card className="mb-4 border">
            <Card.Header className="d-flex align-items-center bg-light">
                <TbFolders className="me-2 fs-4" />
                <h5 className="mb-0">Docker File Structure</h5>
            </Card.Header>
            <Card.Body>
                <pre className="bg-dark text-light p-3 rounded small">{`project-root/
├── docker-compose.yml            # Container orchestration
├── containers/
│   ├── nginx/
│   │   └── default.conf          # Nginx reverse proxy config
│   └── php/
│       └── Dockerfile            # PHP-FPM image build
├── backend/                      # Mounted into nginx + php
│   ├── database/
│   │   └── schema.sql            # Auto-loaded by MySQL on first run
│   └── ...
└── frontend/                     # Mounted into vite
    └── ...`}</pre>
            </Card.Body>
        </Card>
    </>
);

export default HomePage;
