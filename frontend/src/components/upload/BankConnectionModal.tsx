import { useState } from 'react';
import { Link2, Building2, Shield, AlertTriangle } from 'lucide-react';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

interface BankOption {
    id: string;
    name: string;
    logo?: string;
    isSupported: boolean;
}

const supportedBanks: BankOption[] = [
    { id: 'demo-bank', name: 'Demo Bank (Testing)', isSupported: true },
    { id: 'wells-fargo', name: 'Wells Fargo', isSupported: true },
    { id: 'bank-of-america', name: 'Bank of America', isSupported: true },
    { id: 'chase', name: 'Chase', isSupported: true },
    { id: 'other', name: 'Other Bank (Manual Upload)', isSupported: false }
];

interface BankConnectionModalProps {
    onConnect: (connection: any) => void;
}

export const BankConnectionModal = ({ onConnect }: BankConnectionModalProps) => {
    const [isOpen, setIsOpen] = useState(false);
    const [selectedBank, setSelectedBank] = useState<string>('');
    const [credentials, setCredentials] = useState({
        username: '',
        password: ''
    });
    const [isConnecting, setIsConnecting] = useState(false);
    const [error, setError] = useState<string>('');

    const handleConnect = async () => {
        if (!selectedBank || !credentials.username || !credentials.password) {
            setError('Please fill in all required fields');
            return;
        }

        setIsConnecting(true);
        setError('');

        try {
            // Simulate API call
            await new Promise(resolve => setTimeout(resolve, 2000));

            const connection = {
                bankId: selectedBank,
                bankName: supportedBanks.find(b => b.id === selectedBank)?.name,
                accountsConnected: Math.floor(Math.random() * 3) + 1,
                success: true
            };

            onConnect(connection);
            setIsOpen(false);

            // Reset form
            setSelectedBank('');
            setCredentials({ username: '', password: '' });
        } catch {
            setError('Failed to connect to bank. Please check your credentials and try again.');
        } finally {
            setIsConnecting(false);
        }
    };

    return (
        <Dialog
            open={isOpen}
            onOpenChange={setIsOpen}
        >
            <DialogTrigger asChild>
                <Button
                    variant='outline'
                    className='w-full'
                >
                    <Link2 className='mr-2 h-4 w-4' />
                    Connect to Bank
                </Button>
            </DialogTrigger>
            <DialogContent className='max-w-md'>
                <DialogHeader>
                    <DialogTitle className='flex items-center gap-2'>
                        <Building2 className='h-5 w-5' />
                        Connect Your Bank
                    </DialogTitle>
                    <DialogDescription>
                        Securely connect to your business bank account to automatically import statements.
                    </DialogDescription>
                </DialogHeader>

                <div className='space-y-4'>
                    {/* Security Notice */}
                    <Alert>
                        <Shield className='h-4 w-4' />
                        <AlertDescription className='text-xs'>
                            Your credentials are encrypted and never stored. We use bank-grade security protocols.
                        </AlertDescription>
                    </Alert>

                    {/* Bank Selection */}
                    <div className='space-y-2'>
                        <Label htmlFor='bank'>Select Your Bank</Label>
                        <Select
                            value={selectedBank}
                            onValueChange={setSelectedBank}
                        >
                            <SelectTrigger>
                                <SelectValue placeholder='Choose your bank...' />
                            </SelectTrigger>
                            <SelectContent>
                                {supportedBanks.map(bank => (
                                    <SelectItem
                                        key={bank.id}
                                        value={bank.id}
                                        disabled={!bank.isSupported}
                                    >
                                        <div className='flex items-center justify-between w-full'>
                                            <span>{bank.name}</span>
                                            {!bank.isSupported && (
                                                <span className='text-xs text-muted-foreground ml-2'>
                                                    (Not supported)
                                                </span>
                                            )}
                                        </div>
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>

                    {/* Credentials Form */}
                    {selectedBank && selectedBank !== 'other' && (
                        <Card>
                            <CardHeader className='pb-3'>
                                <CardTitle className='text-sm'>Bank Credentials</CardTitle>
                                <CardDescription className='text-xs'>
                                    Enter your online banking username and password
                                </CardDescription>
                            </CardHeader>
                            <CardContent className='space-y-3'>
                                <div className='space-y-2'>
                                    <Label htmlFor='username'>Username</Label>
                                    <Input
                                        id='username'
                                        type='text'
                                        value={credentials.username}
                                        onChange={e =>
                                            setCredentials(prev => ({
                                                ...prev,
                                                username: e.target.value
                                            }))
                                        }
                                        placeholder='Your banking username'
                                        disabled={isConnecting}
                                    />
                                </div>
                                <div className='space-y-2'>
                                    <Label htmlFor='password'>Password</Label>
                                    <Input
                                        id='password'
                                        type='password'
                                        value={credentials.password}
                                        onChange={e =>
                                            setCredentials(prev => ({
                                                ...prev,
                                                password: e.target.value
                                            }))
                                        }
                                        placeholder='Your banking password'
                                        disabled={isConnecting}
                                    />
                                </div>
                            </CardContent>
                        </Card>
                    )}

                    {/* Manual Upload Notice */}
                    {selectedBank === 'other' && (
                        <Alert>
                            <AlertTriangle className='h-4 w-4' />
                            <AlertDescription className='text-sm'>
                                Bank not supported for direct connection. Please use the manual file upload option
                                instead.
                            </AlertDescription>
                        </Alert>
                    )}

                    {/* Error Message */}
                    {error && (
                        <Alert variant='destructive'>
                            <AlertDescription>{error}</AlertDescription>
                        </Alert>
                    )}

                    {/* Action Buttons */}
                    <div className='flex justify-end gap-2 pt-2'>
                        <Button
                            variant='outline'
                            onClick={() => setIsOpen(false)}
                            disabled={isConnecting}
                        >
                            Cancel
                        </Button>
                        <Button
                            onClick={handleConnect}
                            disabled={isConnecting || !selectedBank || selectedBank === 'other'}
                        >
                            {isConnecting ? 'Connecting...' : 'Connect'}
                        </Button>
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    );
};
