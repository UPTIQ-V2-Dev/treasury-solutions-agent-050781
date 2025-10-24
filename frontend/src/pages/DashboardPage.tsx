import { ComingSoonPage } from './ComingSoonPage';

export const DashboardPage = () => {
    return (
        <ComingSoonPage
            title='Dashboard Overview'
            description='Interactive dashboard with comprehensive financial metrics and visualizations'
            features={[
                'Cash flow analysis with trend charts',
                'Interactive liquidity heatmaps',
                'Monthly and quarterly financial summaries',
                'Customizable date range filters',
                'Export capabilities for all charts and data',
                'Real-time balance tracking'
            ]}
        />
    );
};
