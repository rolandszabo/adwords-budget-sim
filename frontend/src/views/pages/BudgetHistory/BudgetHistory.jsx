import PageBreadcrumb from '@/components/PageBreadcrumb';
import { Container, Card, Alert, Row, Col, Tab, Nav } from 'react-bootstrap';
import { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { TbUpload, TbPlayerPlay, TbReportAnalytics, TbEdit, TbList } from 'react-icons/tb';

import ManualInputSection from './ManualInputSection';
import BudgetUploadSection from './BudgetUploadSection';
import BudgetHistoriesList from './BudgetHistoriesList';
import BudgetValuesPanel from './BudgetValuesPanel';
import SimulationControls from './SimulationControls';
import CostsGeneratedPanel from './CostsGeneratedPanel';
import DailyHistoryReport from './DailyHistoryReport';
import CostsGeneratedTextPanel from './CostsGeneratedTextPanel';

const BudgetHistory = () => {
    const [histories, setHistories] = useState([]);
    const [selectedHistory, setSelectedHistory] = useState(null);
    const [values, setValues] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [success, setSuccess] = useState(null);

    //tab persitance
    const [searchParams, setSearchParams] = useSearchParams();
    const validTabs = ['manual', 'upload', 'manage', 'simulate'];
    const activeTab = validTabs.includes(searchParams.get('tab')) ? searchParams.get('tab') : 'manual';
    const setActiveTab = useCallback((tab) => {
        setSearchParams({ tab }, { replace: true });
    }, [setSearchParams]);

    // Upload state
    const [files, setFiles] = useState([]);
    const [uploadName, setUploadName] = useState('');
    const [uploading, setUploading] = useState(false);

    // Manual input state
    const [saving, setSaving] = useState(false);
    const [editData, setEditData] = useState(null);

    // Simulation state
    const [simulationHistoryId, setSimulationHistoryId] = useState('');
    const [simulationStartDate, setSimulationStartDate] = useState('');
    const [simulationEndDate, setSimulationEndDate] = useState('');
    const [simulating, setSimulating] = useState(false);
    const [simulationResults, setSimulationResults] = useState(null);

    const fetchHistories = async () => {
        setLoading(true);
        setError(null);
        try {
            const response = await fetch('/api/budget-history');
            if (!response.ok) throw new Error('Failed to fetch histories');
            const data = await response.json();
            setHistories(data);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const fetchValues = async (historyId) => {
        try {
            const response = await fetch(`/api/budget-history/${historyId}/values`);
            if (!response.ok) throw new Error('Failed to fetch values');
            const data = await response.json();
            setValues(data);
            setSelectedHistory(historyId);
        } catch (err) {
            setError(err.message);
        }
    };

    const deleteHistory = async (historyId) => {
        if (!confirm('Are you sure you want to delete this history?')) return;
        try {
            const response = await fetch(`/api/budget-history/${historyId}`, {
                method: 'DELETE'
            });
            if (!response.ok) throw new Error('Failed to delete history');
            setHistories(histories.filter(h => h.history_id !== historyId));
            if (selectedHistory === historyId) {
                setSelectedHistory(null);
                setValues([]);
            }
            setSuccess('Budget history deleted successfully');
            setTimeout(() => setSuccess(null), 3000);
        } catch (err) {
            setError(err.message);
        }
    };

    const handleManualSave = async (name, csvData, editId = null) => {
        setSaving(true);
        setError(null);

        try {
            let response;

            if (editId) {
                // Update existing history - delete and recreate
                await fetch(`/api/budget-history/${editId}`, { method: 'DELETE' });
                response = await fetch('/api/budget-history', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        name: name,
                        csv_data: csvData
                    })
                });
            } else {
                // Create new history
                response = await fetch('/api/budget-history', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        name: name,
                        csv_data: csvData
                    })
                });
            }

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || 'Failed to save');
            }

            await fetchHistories();
            setEditData(null);
            setSuccess(`Budget history "${data.name}" ${editId ? 'updated' : 'created'} with ${csvData.length} entries`);
            setTimeout(() => setSuccess(null), 5000);

            return data;
        } catch (err) {
            setError(err.message);
            throw err;
        } finally {
            setSaving(false);
        }
    };

    const handleEdit = async (history) => {
        try {
            // Fetch the values for this history
            const response = await fetch(`/api/budget-history/${history.history_id}/values`);
            if (!response.ok) throw new Error('Failed to fetch values');
            const values = await response.json();


            //Set edit data and switch to manual input tab
            setEditData({
                history_id: history.history_id,
                name: history.name,
                values: values
            });
            setActiveTab('manual');
        } catch (err) {
            setError(err.message);
        }
    };

    const handleCancelEdit = () => {
        setEditData(null);
    };

    const handleUpload = async (uploadedFiles) => {
        if (!uploadedFiles || uploadedFiles.length === 0) {
            return Promise.reject(new Error('No files selected'));
        }

        setUploading(true);
        setError(null);

        const formData = new FormData();
        formData.append('file', uploadedFiles[0]);
        formData.append('name', uploadName || 'Uploaded CSV');

        try {
            const response = await fetch('/api/budget-history/upload', {
                method: 'POST',
                body: formData
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || 'Upload failed');
            }

            setUploadName('');
            setFiles([]);
            await fetchHistories();
            setSuccess(`Budget history "${data.name}" created with ${data.values_count} values`);
            setTimeout(() => setSuccess(null), 5000);

            return data;
        } catch (err) {
            setError(err.message);
            throw err;
        } finally {
            setUploading(false);
        }
    };

    const runSimulation = async () => {
        if (!simulationHistoryId) {
            setError('Please select a budget history to simulate');
            return;
        }

        setSimulating(true);
        setError(null);
        setSimulationResults(null);

        try {
            // Run simulation
            const response = await fetch('/api/simulate', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    historyId: simulationHistoryId,
                    startDate: simulationStartDate,
                    endDate: simulationEndDate
                })
            });

            const results = await response.json();
            if (!response.ok) {
                throw new Error(results.error || 'Simulation failed');
            }
            console.log(results);

            setSimulationResults(results);
            setSuccess('Simulation completed successfully');
            setTimeout(() => setSuccess(null), 3000);
        } catch (err) {
            console.log(err);
            setError(err.message);
        } finally {
            setSimulating(false);
        }
    };

    useEffect(() => {
        fetchHistories();
    }, []);

    return (
        <Container fluid>
            <PageBreadcrumb title="Budget History" subtitle="Upload, view, and simulate budget histories" />

            {error && (
                <Alert variant="danger" dismissible onClose={() => setError(null)}>
                    {error}
                </Alert>
            )}

            {success && (
                <Alert variant="success" dismissible onClose={() => setSuccess(null)}>
                    {success}
                </Alert>
            )}

            <Tab.Container activeKey={activeTab} onSelect={(k) => setActiveTab(k)}>
                <Card className="mb-4">
                    <Card.Header>
                        <Nav variant="tabs">
                            <Nav.Item>
                                <Nav.Link eventKey="manual">
                                    <TbEdit className="me-1" /> Manual Input
                                    {editData && <span className="badge bg-warning ms-1">Editing</span>}
                                </Nav.Link>
                            </Nav.Item>
                            <Nav.Item>
                                <Nav.Link eventKey="upload">
                                    <TbUpload className="me-1" /> CSV Upload
                                </Nav.Link>
                            </Nav.Item>
                            <Nav.Item>
                                <Nav.Link eventKey="manage">
                                    <TbList className="me-1" /> Manage
                                </Nav.Link>
                            </Nav.Item>
                            <Nav.Item>
                                <Nav.Link eventKey="simulate">
                                    <TbPlayerPlay className="me-1" /> Run Simulation
                                </Nav.Link>
                            </Nav.Item>
                        </Nav>
                    </Card.Header>
                    <Card.Body>
                        <Tab.Content>
                            {/* Manual Input Tab */}
                            <Tab.Pane eventKey="manual">
                                <ManualInputSection
                                    onSave={handleManualSave}
                                    saving={saving}
                                    editData={editData}
                                    onCancelEdit={handleCancelEdit}
                                />
                            </Tab.Pane>

                            {/* CSV Upload Tab */}
                            <Tab.Pane eventKey="upload">
                                <BudgetUploadSection
                                    files={files}
                                    setFiles={setFiles}
                                    uploadName={uploadName}
                                    setUploadName={setUploadName}
                                    onUpload={handleUpload}
                                    uploading={uploading}
                                />
                            </Tab.Pane>

                            {/* Manage Tab */}
                            <Tab.Pane eventKey="manage">
                                <Row>
                                    <Col lg={6}>
                                        <BudgetHistoriesList
                                            histories={histories}
                                            selectedHistory={selectedHistory}
                                            loading={loading}
                                            onRefresh={fetchHistories}
                                            onView={fetchValues}
                                            onEdit={handleEdit}
                                            onDelete={deleteHistory}
                                        />
                                    </Col>
                                    <Col lg={6}>
                                        <BudgetValuesPanel
                                            selectedHistory={selectedHistory}
                                            values={values}
                                        />
                                    </Col>
                                </Row>
                            </Tab.Pane>

                            {/* Simulation Tab */}
                            <Tab.Pane eventKey="simulate">
                                <SimulationControls
                                    histories={histories}
                                    simulationHistoryId={simulationHistoryId}
                                    setSimulationHistoryId={setSimulationHistoryId}
                                    simulationStartDate={simulationStartDate}
                                    setSimulationStartDate={setSimulationStartDate}
                                    simulationEndDate={simulationEndDate}
                                    setSimulationEndDate={setSimulationEndDate}
                                    onRunSimulation={runSimulation}
                                    simulating={simulating}
                                />

                                {simulationResults && (
                                    <Row>
                                        <Col lg={6}>
                                            <CostsGeneratedPanel costs={simulationResults.json.costs} />
                                        </Col>
                                        <Col lg={6}>
                                            <DailyHistoryReport dailyReports={simulationResults.json.dailyReports} />
                                        </Col>


                                        <Col lg={12}>
                                            <CostsGeneratedTextPanel costText={simulationResults.costText} />
                                        </Col>

                                    </Row>
                                )}

                                {!simulationResults && !simulating && (
                                    <div className="text-center py-5 text-muted">
                                        <TbReportAnalytics className="fs-1 mb-3" />
                                        <p>Select a budget history and run the simulation to see results.</p>
                                    </div>
                                )}
                            </Tab.Pane>
                        </Tab.Content>
                    </Card.Body>
                </Card>
            </Tab.Container>
        </Container>
    );
};

export default BudgetHistory;
