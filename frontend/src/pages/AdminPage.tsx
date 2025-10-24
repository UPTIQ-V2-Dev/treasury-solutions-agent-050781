import { useQuery } from '@tanstack/react-query';
import { AlertCircle, Shield, Activity } from 'lucide-react';
import { ThresholdSettings } from '@/components/admin/ThresholdSettings';
import { UserManagement } from '@/components/admin/UserManagement';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { getAdminConfig, getAuditLogs } from '@/services/admin';
import { isAdmin, getStoredUser } from '@/lib/api';

export const AdminPage = () => {
    const currentUser = getStoredUser();

    const {
        data: config,
        isLoading: configLoading,
        error: configError
    } = useQuery({
        queryKey: ['admin-config'],
        queryFn: getAdminConfig
    });

    const { data: auditLogs, isLoading: auditLoading } = useQuery({
        queryKey: ['admin-audit-logs', 1],
        queryFn: () => getAuditLogs(1, 10)
    });

    // Check if user is admin
    if (!currentUser || !isAdmin(currentUser)) {
        return (
            <div className='space-y-6'>
                <div>
                    <h1 className='text-2xl font-bold'>Access Denied</h1>
                    <p className='text-muted-foreground'>Administrative privileges required</p>
                </div>

                <Alert variant='destructive'>
                    <Shield className='h-4 w-4' />
                    <AlertDescription>
                        You do not have permission to access this page. Please contact an administrator if you believe
                        this is an error.
                    </AlertDescription>
                </Alert>
            </div>
        );
    }

    if (configError) {
        return (
            <div className='space-y-6'>
                <div>
                    <h1 className='text-2xl font-bold'>Administration</h1>
                    <p className='text-muted-foreground'>System configuration and user management</p>
                </div>

                <Alert variant='destructive'>
                    <AlertCircle className='h-4 w-4' />
                    <AlertDescription>Failed to load administrative settings. Please try again later.</AlertDescription>
                </Alert>
            </div>
        );
    }

    const getActionBadgeColor = (action: string) => {
        const colors: Record<string, string> = {
            CREATE_USER: 'bg-green-100 text-green-800',
            UPDATE_CONFIG: 'bg-blue-100 text-blue-800',
            DELETE_USER: 'bg-red-100 text-red-800',
            GENERATE_REPORT: 'bg-purple-100 text-purple-800'
        };
        return colors[action] || 'bg-gray-100 text-gray-800';
    };

    return (
        <div className='space-y-6'>
            <div>
                <h1 className='text-2xl font-bold'>Administration</h1>
                <p className='text-muted-foreground'>System configuration and user management</p>
            </div>

            <Tabs
                defaultValue='settings'
                className='space-y-4'
            >
                <TabsList>
                    <TabsTrigger value='settings'>System Settings</TabsTrigger>
                    <TabsTrigger value='users'>User Management</TabsTrigger>
                    <TabsTrigger value='audit'>Audit Logs</TabsTrigger>
                </TabsList>

                <TabsContent
                    value='settings'
                    className='space-y-4'
                >
                    {config && (
                        <div className='space-y-6'>
                            <ThresholdSettings
                                config={config}
                                isLoading={configLoading}
                            />

                            <Card>
                                <CardHeader>
                                    <CardTitle>System Configuration</CardTitle>
                                    <p className='text-sm text-muted-foreground'>
                                        Current system settings and preferences
                                    </p>
                                </CardHeader>
                                <CardContent>
                                    <div className='grid grid-cols-1 md:grid-cols-2 gap-6'>
                                        <div className='space-y-3'>
                                            <h4 className='font-medium'>Application Settings</h4>
                                            <div className='space-y-2'>
                                                <div className='flex items-center justify-between p-2 rounded bg-muted/50'>
                                                    <span className='text-sm'>Mock Data Mode</span>
                                                    <Badge
                                                        variant={
                                                            config.systemSettings.mockDataEnabled
                                                                ? 'default'
                                                                : 'secondary'
                                                        }
                                                    >
                                                        {config.systemSettings.mockDataEnabled ? 'Enabled' : 'Disabled'}
                                                    </Badge>
                                                </div>
                                                <div className='flex items-center justify-between p-2 rounded bg-muted/50'>
                                                    <span className='text-sm'>Auto Recommendations</span>
                                                    <Badge
                                                        variant={
                                                            config.systemSettings.autoRecommendations
                                                                ? 'default'
                                                                : 'secondary'
                                                        }
                                                    >
                                                        {config.systemSettings.autoRecommendations
                                                            ? 'Enabled'
                                                            : 'Disabled'}
                                                    </Badge>
                                                </div>
                                                <div className='flex items-center justify-between p-2 rounded bg-muted/50'>
                                                    <span className='text-sm'>Email Notifications</span>
                                                    <Badge
                                                        variant={
                                                            config.systemSettings.emailNotifications
                                                                ? 'default'
                                                                : 'secondary'
                                                        }
                                                    >
                                                        {config.systemSettings.emailNotifications
                                                            ? 'Enabled'
                                                            : 'Disabled'}
                                                    </Badge>
                                                </div>
                                            </div>
                                        </div>

                                        <div className='space-y-3'>
                                            <h4 className='font-medium'>Data Retention</h4>
                                            <div className='space-y-2'>
                                                <div className='flex items-center justify-between p-2 rounded bg-muted/50'>
                                                    <span className='text-sm'>Report Retention</span>
                                                    <Badge variant='outline'>
                                                        {config.systemSettings.reportRetentionDays} days
                                                    </Badge>
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    {config.branding && (
                                        <div className='mt-6 pt-6 border-t'>
                                            <h4 className='font-medium mb-3'>Branding Configuration</h4>
                                            <div className='grid grid-cols-1 md:grid-cols-3 gap-4'>
                                                <div className='space-y-1'>
                                                    <label className='text-sm font-medium text-muted-foreground'>
                                                        Company Name
                                                    </label>
                                                    <p className='text-sm font-semibold'>
                                                        {config.branding.companyName}
                                                    </p>
                                                </div>
                                                <div className='space-y-1'>
                                                    <label className='text-sm font-medium text-muted-foreground'>
                                                        Primary Color
                                                    </label>
                                                    <div className='flex items-center gap-2'>
                                                        <div
                                                            className='w-4 h-4 rounded border'
                                                            style={{ backgroundColor: config.branding.primaryColor }}
                                                        />
                                                        <p className='text-sm font-semibold'>
                                                            {config.branding.primaryColor}
                                                        </p>
                                                    </div>
                                                </div>
                                                <div className='space-y-1'>
                                                    <label className='text-sm font-medium text-muted-foreground'>
                                                        Secondary Color
                                                    </label>
                                                    <div className='flex items-center gap-2'>
                                                        <div
                                                            className='w-4 h-4 rounded border'
                                                            style={{ backgroundColor: config.branding.secondaryColor }}
                                                        />
                                                        <p className='text-sm font-semibold'>
                                                            {config.branding.secondaryColor}
                                                        </p>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    )}
                                </CardContent>
                            </Card>
                        </div>
                    )}

                    {configLoading && (
                        <div className='space-y-6'>
                            <div className='h-64 bg-muted rounded animate-pulse' />
                            <div className='h-32 bg-muted rounded animate-pulse' />
                        </div>
                    )}
                </TabsContent>

                <TabsContent value='users'>
                    <UserManagement />
                </TabsContent>

                <TabsContent value='audit'>
                    <Card>
                        <CardHeader>
                            <CardTitle className='flex items-center gap-2'>
                                <Activity className='h-5 w-5' />
                                System Activity Log
                            </CardTitle>
                            <p className='text-sm text-muted-foreground'>Recent system activities and user actions</p>
                        </CardHeader>
                        <CardContent>
                            {auditLoading ? (
                                <div className='space-y-2'>
                                    {Array.from({ length: 8 }).map((_, index) => (
                                        <div
                                            key={index}
                                            className='h-12 bg-muted rounded animate-pulse'
                                        />
                                    ))}
                                </div>
                            ) : auditLogs && auditLogs.results.length > 0 ? (
                                <Table>
                                    <TableHeader>
                                        <TableRow>
                                            <TableHead>Action</TableHead>
                                            <TableHead>User</TableHead>
                                            <TableHead>Resource</TableHead>
                                            <TableHead>Details</TableHead>
                                            <TableHead>Time</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {auditLogs.results.map(log => (
                                            <TableRow key={log.id}>
                                                <TableCell>
                                                    <Badge
                                                        variant='outline'
                                                        className={getActionBadgeColor(log.action)}
                                                    >
                                                        {log.action.replace('_', ' ')}
                                                    </Badge>
                                                </TableCell>
                                                <TableCell>
                                                    <div>
                                                        <div className='font-medium text-sm'>{log.userEmail}</div>
                                                        {log.ipAddress && (
                                                            <div className='text-xs text-muted-foreground'>
                                                                {log.ipAddress}
                                                            </div>
                                                        )}
                                                    </div>
                                                </TableCell>
                                                <TableCell>
                                                    <span className='text-sm font-medium'>{log.resource}</span>
                                                </TableCell>
                                                <TableCell>
                                                    <span className='text-sm'>{log.details}</span>
                                                </TableCell>
                                                <TableCell>
                                                    <div className='text-sm'>
                                                        {new Date(log.timestamp).toLocaleDateString('en-US', {
                                                            month: 'short',
                                                            day: 'numeric',
                                                            hour: '2-digit',
                                                            minute: '2-digit'
                                                        })}
                                                    </div>
                                                </TableCell>
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                            ) : (
                                <div className='text-center py-8'>
                                    <p className='text-muted-foreground'>No audit logs available</p>
                                </div>
                            )}
                        </CardContent>
                    </Card>
                </TabsContent>
            </Tabs>
        </div>
    );
};
