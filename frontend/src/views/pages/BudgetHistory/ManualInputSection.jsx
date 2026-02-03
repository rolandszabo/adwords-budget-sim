import { Card, Row, Col, Form, Button, Table, Badge, InputGroup, Alert } from 'react-bootstrap';
import { useState, useEffect } from 'react';
import { TbPlus, TbTrash, TbDeviceFloppy, TbCalendar, TbClock, TbCurrencyDollar, TbX } from 'react-icons/tb';

const ManualInputSection = ({ onSave, saving, editData, onCancelEdit }) => {
    const [historyName, setHistoryName] = useState('');
    const [entries, setEntries] = useState([createEmptyEntry()]);

    const isEditMode = editData !== null && editData !== undefined;

    // Load edit data when it changes
    useEffect(() => {
        if (editData) {
            setHistoryName(editData.name || '');
            if (editData.values && editData.values.length > 0) {
                const loadedEntries = editData.values.map((v, idx) => ({
                    id: idx + Date.now(),
                    date: formatDateForInput(v.change_datetime),
                    time: formatTimeForInput(v.change_datetime),
                    budget: String(parseFloat(v.budget_amount))
                }));
                setEntries(loadedEntries);
            }
        }
    }, [editData]);

    // Parse "YYYY-MM-DD HH:MM:SS" directly without relying on new Date()
    function formatDateForInput(datetime) {
        // datetime format: "2019-01-01 10:00:00"
        const [datePart] = datetime.split(' ');
        return datePart; // Already YYYY-MM-DD
    }

    function formatTimeForInput(datetime) {
        // datetime format: "2019-01-01 10:00:00"
        const [, timePart] = datetime.split(' ');
        return timePart.substring(0, 5); // "HH:MM"
    }

    function createEmptyEntry() {
        return {
            id: Date.now() + Math.random(),
            date: '',
            time: '',
            budget: ''
        };
    }

    const addEntry = () => {
        setEntries([...entries, createEmptyEntry()]);
    };

    const removeEntry = (id) => {
        if (entries.length > 1) {
            setEntries(entries.filter(e => e.id !== id));
        }
    };

    const updateEntry = (id, field, value) => {
        setEntries(entries.map(e =>
            e.id === id ? { ...e, [field]: value } : e
        ));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        // Validate entries
        const validEntries = entries.filter(e => e.date && e.time && e.budget !== '');

        if (validEntries.length === 0) {
            alert('Please add at least one valid budget entry');
            return;
        }

        // Transform to API format
        const csvData = validEntries.map(e => ({
            date: e.date.split('-').reverse().join('.'), // YYYY-MM-DD to DD.MM.YYYY
            time: e.time,
            budget: parseFloat(e.budget)
        }));

        try {
            const editId = isEditMode ? editData.history_id : null;
            await onSave(historyName || 'Manual Entry', csvData, editId);
            // Reset form on success
            resetForm();
        } catch (err) {
            // Error handled by parent
        }
    };

    const resetForm = () => {
        setHistoryName('');
        setEntries([createEmptyEntry()]);
    };

    const handleCancelEdit = () => {
        resetForm();
        if (onCancelEdit) {
            onCancelEdit();
        }
    };

    const sortEntriesByDateTime = () => {
        const sorted = [...entries].sort((a, b) => {
            const dateTimeA = `${a.date}T${a.time || '00:00'}`;
            const dateTimeB = `${b.date}T${b.time || '00:00'}`;
            return dateTimeA.localeCompare(dateTimeB);
        });
        setEntries(sorted);
    };

    const fillExampleData = () => {
        setHistoryName('Example Budget History');
        setEntries([
            { id: 1, date: '2019-01-01', time: '10:00', budget: '7' },
            { id: 2, date: '2019-01-01', time: '11:00', budget: '0' },
            { id: 3, date: '2019-01-01', time: '12:00', budget: '1' },
            { id: 4, date: '2019-01-01', time: '23:00', budget: '6' },
            { id: 5, date: '2019-01-03', time: '12:00', budget: '0' },
            { id: 6, date: '2019-01-03', time: '14:00', budget: '1' },
            { id: 7, date: '2019-05-01', time: '10:00', budget: '2' },
            { id: 8, date: '2019-06-01', time: '00:00', budget: '0' },
            { id: 9, date: '2019-09-02', time: '13:13', budget: '1' },
        ]);
    };

    const validEntriesCount = entries.filter(e => e.date && e.time && e.budget !== '').length;

    return (
        <Card className={`mb-4 border ${isEditMode ? 'border-warning' : ''}`}>
            <Card.Header className={`d-flex align-items-center justify-content-between ${isEditMode ? 'bg-warning bg-opacity-10' : 'bg-light'}`}>
                <div className="d-flex align-items-center">
                    <TbPlus className="me-2 fs-4" />
                    <h6 className="mb-0">
                        {isEditMode ? `Edit Budget History #${editData.history_id}` : 'Create Budget History Manually'}
                    </h6>
                </div>
                <div>
                    {isEditMode && (
                        <Button variant="outline-secondary" size="sm" className="me-2" onClick={handleCancelEdit}>
                            <TbX className="me-1" /> Cancel Edit
                        </Button>
                    )}
                    {!isEditMode && (
                        <Button variant="outline-secondary" size="sm" onClick={fillExampleData}>
                            Fill Example Data
                        </Button>
                    )}
                </div>
            </Card.Header>
            {isEditMode && (
                <Alert variant="warning" className="mb-0 rounded-0 py-2">
                    You are editing an existing budget history. Changes will replace all existing values.
                </Alert>
            )}
            <Card.Body>
                <Form onSubmit={handleSubmit}>
                    <Row className="mb-4">
                        <Col md={6}>
                            <Form.Group>
                                <Form.Label>History Name</Form.Label>
                                <Form.Control
                                    type="text"
                                    placeholder="e.g., Q1 2019 Campaign"
                                    value={historyName}
                                    onChange={(e) => setHistoryName(e.target.value)}
                                />
                            </Form.Group>
                        </Col>
                        <Col md={6} className="d-flex align-items-end">
                            <div className="text-muted small">
                                Add budget changes below. Each entry represents when the budget was changed.
                            </div>
                        </Col>
                    </Row>

                    <Card className="mb-3">
                        <Card.Header className="bg-white d-flex justify-content-between align-items-center py-2">
                            <span>
                                <strong>Budget Entries</strong>
                                {validEntriesCount > 0 && (
                                    <Badge bg="success" className="ms-2">{validEntriesCount} valid</Badge>
                                )}
                            </span>
                            <div>
                                <Button
                                    variant="outline-secondary"
                                    size="sm"
                                    className="me-2"
                                    onClick={sortEntriesByDateTime}
                                    disabled={entries.length < 2}
                                >
                                    Sort by Date/Time
                                </Button>
                                <Button variant="outline-primary" size="sm" onClick={addEntry}>
                                    <TbPlus className="me-1" /> Add Entry
                                </Button>
                            </div>
                        </Card.Header>
                        <div style={{ maxHeight: '1000px', overflowY: 'auto' }}>
                            <Table className="mb-0" hover>
                                <thead className="sticky-top bg-light">
                                    <tr>
                                        <th style={{ width: '35%' }}>
                                            <TbCalendar className="me-1" /> Date
                                        </th>
                                        <th style={{ width: '25%' }}>
                                            <TbClock className="me-1" /> Time
                                        </th>
                                        <th style={{ width: '25%' }}>
                                            <TbCurrencyDollar className="me-1" /> Budget
                                        </th>
                                        <th style={{ width: '15%' }}>Action</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {entries.map((entry, index) => (
                                        <tr key={entry.id}>
                                            <td>
                                                <Form.Control
                                                    type="date"
                                                    size="sm"
                                                    value={entry.date}
                                                    onChange={(e) => updateEntry(entry.id, 'date', e.target.value)}
                                                    required
                                                />
                                            </td>
                                            <td>
                                                <Form.Control
                                                    type="time"
                                                    size="sm"
                                                    value={entry.time}
                                                    onChange={(e) => updateEntry(entry.id, 'time', e.target.value)}
                                                    required
                                                />
                                            </td>
                                            <td>
                                                <InputGroup size="sm">
                                                    <Form.Control
                                                        type="number"
                                                        min="0"
                                                        step="0.01"
                                                        placeholder="0.00"
                                                        value={entry.budget}
                                                        onChange={(e) => updateEntry(entry.id, 'budget', e.target.value)}
                                                        required
                                                    />
                                                </InputGroup>
                                            </td>
                                            <td>
                                                <Button
                                                    variant="outline-danger"
                                                    size="sm"
                                                    onClick={() => removeEntry(entry.id)}
                                                    disabled={entries.length === 1}
                                                    title="Remove entry"
                                                >
                                                    <TbTrash />
                                                </Button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </Table>
                        </div>
                    </Card>

                    <div className="d-flex justify-content-between align-items-center">
                        <small className="text-muted">
                            Tip: Use budget = 0 to pause the campaign. The budget persists until the next change.
                        </small>
                        <Button
                            type="submit"
                            variant={isEditMode ? 'warning' : 'success'}
                            disabled={saving || validEntriesCount === 0}
                        >
                            <TbDeviceFloppy className="me-2" />
                            {saving ? 'Saving...' : (isEditMode ? 'Update Budget History' : 'Save Budget History')}
                        </Button>
                    </div>
                </Form>
            </Card.Body>
        </Card>
    );
};

export default ManualInputSection;
