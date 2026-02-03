import { Card, Table, Badge } from 'react-bootstrap';
import { TbReportAnalytics } from 'react-icons/tb';

const DailyHistoryReport = ({ dailyReports }) => {
    const totalBudget = dailyReports.reduce((sum, r) => sum + r.budget, 0);
    const totalCosts = dailyReports.reduce((sum, r) => sum + r.costs, 0);

    return (
        <Card className="mb-4 border">
            <Card.Header className="bg-light d-flex align-items-center">
                <TbReportAnalytics className="me-2 fs-4 text-info" />
                <h6 className="mb-0">Daily History Report</h6>
                <Badge bg="info" className="ms-auto">{dailyReports.length} days</Badge>
            </Card.Header>
            <Card.Body className="p-0">
                <div style={{ maxHeight: '800px', overflowY: 'auto' }}>
                    <Table striped hover className="mb-0">
                        <thead className="sticky-top bg-white">
                            <tr>
                                <th>Date</th>
                                <th className="text-end">Budget</th>
                                <th className="text-end">Costs</th>
                            </tr>
                        </thead>
                        <tbody>
                            {dailyReports.map((report, idx) => (
                                <tr key={idx}>
                                    <td><code>{report.date}</code></td>
                                    <td className="text-end">
                                        <Badge bg={report.budget === 0 ? 'secondary' : 'primary'}>
                                            {report.budget.toFixed(2)}
                                        </Badge>
                                    </td>
                                    <td className="text-end">
                                        <Badge bg={report.costs === 0 ? 'secondary' : 'success'}>
                                            {report.costs.toFixed(2)}
                                        </Badge>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                        <tfoot className="table-dark">
                            <tr>
                                <td><strong>Total</strong></td>
                                <td className="text-end">
                                    <strong>{totalBudget.toFixed(2)}</strong>
                                </td>
                                <td className="text-end">
                                    <strong>{totalCosts.toFixed(2)}</strong>
                                </td>
                            </tr>
                        </tfoot>
                    </Table>
                </div>
            </Card.Body>
        </Card>
    );
};

export default DailyHistoryReport;
