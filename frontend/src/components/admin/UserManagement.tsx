import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, MoreHorizontal, Pencil, Trash2, Users } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger
} from '@/components/ui/dialog';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger
} from '@/components/ui/dropdown-menu';
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle
} from '@/components/ui/alert-dialog';
import { getUsers, createUser, updateUser, deleteUser } from '@/services/admin';
import type { User } from '@/types/user';
import type { CreateUserInput, UpdateUserInput, UserRole } from '@/types/admin';
import { toast } from 'sonner';

export const UserManagement = () => {
    const [page, setPage] = useState(1);
    const [createOpen, setCreateOpen] = useState(false);
    const [editUser, setEditUser] = useState<User | null>(null);
    const [deleteUserId, setDeleteUserId] = useState<string | number | null>(null);

    const [createForm, setCreateForm] = useState<CreateUserInput>({
        email: '',
        name: '',
        role: 'USER',
        password: ''
    });

    const [editForm, setEditForm] = useState<UpdateUserInput>({
        name: '',
        role: 'USER',
        isEmailVerified: false
    });

    const queryClient = useQueryClient();

    const { data: usersData, isLoading } = useQuery({
        queryKey: ['admin-users', page],
        queryFn: () => getUsers(page, 10)
    });

    const createMutation = useMutation({
        mutationFn: createUser,
        onSuccess: () => {
            toast.success('User created successfully');
            setCreateOpen(false);
            setCreateForm({ email: '', name: '', role: 'USER', password: '' });
            queryClient.invalidateQueries({ queryKey: ['admin-users'] });
        },
        onError: (error: any) => {
            toast.error(error.response?.data?.message || 'Failed to create user');
        }
    });

    const updateMutation = useMutation({
        mutationFn: ({ userId, userData }: { userId: string | number; userData: UpdateUserInput }) =>
            updateUser(userId, userData),
        onSuccess: () => {
            toast.success('User updated successfully');
            setEditUser(null);
            queryClient.invalidateQueries({ queryKey: ['admin-users'] });
        },
        onError: (error: any) => {
            toast.error(error.response?.data?.message || 'Failed to update user');
        }
    });

    const deleteMutation = useMutation({
        mutationFn: deleteUser,
        onSuccess: data => {
            toast.success(data.message);
            setDeleteUserId(null);
            queryClient.invalidateQueries({ queryKey: ['admin-users'] });
        },
        onError: (error: any) => {
            toast.error(error.response?.data?.message || 'Failed to delete user');
        }
    });

    const handleCreate = () => {
        createMutation.mutate(createForm);
    };

    const handleEdit = (user: User) => {
        setEditUser(user);
        setEditForm({
            name: user.name,
            role: user.role,
            isEmailVerified: user.isEmailVerified
        });
    };

    const handleUpdate = () => {
        if (editUser) {
            updateMutation.mutate({
                userId: editUser.id,
                userData: editForm
            });
        }
    };

    const handleDelete = (userId: string | number) => {
        setDeleteUserId(userId);
    };

    const confirmDelete = () => {
        if (deleteUserId) {
            deleteMutation.mutate(deleteUserId);
        }
    };

    const getRoleBadgeColor = (role: UserRole) => {
        return role === 'ADMIN' ? 'bg-purple-100 text-purple-800' : 'bg-gray-100 text-gray-800';
    };

    return (
        <Card>
            <CardHeader>
                <div className='flex items-center justify-between'>
                    <CardTitle className='flex items-center gap-2'>
                        <Users className='h-5 w-5' />
                        User Management
                    </CardTitle>
                    <Dialog
                        open={createOpen}
                        onOpenChange={setCreateOpen}
                    >
                        <DialogTrigger asChild>
                            <Button>
                                <Plus className='h-4 w-4 mr-2' />
                                Add User
                            </Button>
                        </DialogTrigger>
                        <DialogContent>
                            <DialogHeader>
                                <DialogTitle>Create New User</DialogTitle>
                                <DialogDescription>Add a new user to the treasury analysis system</DialogDescription>
                            </DialogHeader>
                            <div className='space-y-4 mt-4'>
                                <div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
                                    <div className='space-y-2'>
                                        <Label htmlFor='create-email'>Email</Label>
                                        <Input
                                            id='create-email'
                                            type='email'
                                            value={createForm.email}
                                            onChange={e =>
                                                setCreateForm(prev => ({
                                                    ...prev,
                                                    email: e.target.value
                                                }))
                                            }
                                        />
                                    </div>
                                    <div className='space-y-2'>
                                        <Label htmlFor='create-name'>Full Name</Label>
                                        <Input
                                            id='create-name'
                                            value={createForm.name}
                                            onChange={e =>
                                                setCreateForm(prev => ({
                                                    ...prev,
                                                    name: e.target.value
                                                }))
                                            }
                                        />
                                    </div>
                                </div>
                                <div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
                                    <div className='space-y-2'>
                                        <Label htmlFor='create-role'>Role</Label>
                                        <Select
                                            value={createForm.role}
                                            onValueChange={(value: UserRole) =>
                                                setCreateForm(prev => ({
                                                    ...prev,
                                                    role: value
                                                }))
                                            }
                                        >
                                            <SelectTrigger>
                                                <SelectValue />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value='USER'>User</SelectItem>
                                                <SelectItem value='ADMIN'>Admin</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>
                                    <div className='space-y-2'>
                                        <Label htmlFor='create-password'>Temporary Password</Label>
                                        <Input
                                            id='create-password'
                                            type='password'
                                            value={createForm.password}
                                            onChange={e =>
                                                setCreateForm(prev => ({
                                                    ...prev,
                                                    password: e.target.value
                                                }))
                                            }
                                        />
                                    </div>
                                </div>
                                <div className='flex justify-end gap-2 pt-4'>
                                    <Button
                                        variant='outline'
                                        onClick={() => setCreateOpen(false)}
                                    >
                                        Cancel
                                    </Button>
                                    <Button
                                        onClick={handleCreate}
                                        disabled={
                                            createMutation.isPending ||
                                            !createForm.email ||
                                            !createForm.name ||
                                            !createForm.password
                                        }
                                    >
                                        {createMutation.isPending ? 'Creating...' : 'Create User'}
                                    </Button>
                                </div>
                            </div>
                        </DialogContent>
                    </Dialog>
                </div>
                <p className='text-sm text-muted-foreground'>Manage user accounts and permissions</p>
            </CardHeader>
            <CardContent>
                {isLoading ? (
                    <div className='space-y-2'>
                        {Array.from({ length: 5 }).map((_, index) => (
                            <div
                                key={index}
                                className='h-12 bg-muted rounded animate-pulse'
                            />
                        ))}
                    </div>
                ) : (
                    <div className='space-y-4'>
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>User</TableHead>
                                    <TableHead>Role</TableHead>
                                    <TableHead>Status</TableHead>
                                    <TableHead>Created</TableHead>
                                    <TableHead className='w-[70px]'>Actions</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {usersData?.results.map(user => (
                                    <TableRow key={user.id}>
                                        <TableCell>
                                            <div>
                                                <div className='font-medium'>{user.name}</div>
                                                <div className='text-sm text-muted-foreground'>{user.email}</div>
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                            <Badge
                                                variant='outline'
                                                className={getRoleBadgeColor(user.role)}
                                            >
                                                {user.role}
                                            </Badge>
                                        </TableCell>
                                        <TableCell>
                                            <div className='flex items-center gap-2'>
                                                <div
                                                    className={`w-2 h-2 rounded-full ${
                                                        user.isEmailVerified ? 'bg-green-500' : 'bg-yellow-500'
                                                    }`}
                                                />
                                                <span className='text-sm'>
                                                    {user.isEmailVerified ? 'Verified' : 'Pending'}
                                                </span>
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                            {new Date(user.createdAt).toLocaleDateString('en-US', {
                                                year: 'numeric',
                                                month: 'short',
                                                day: 'numeric'
                                            })}
                                        </TableCell>
                                        <TableCell>
                                            <DropdownMenu>
                                                <DropdownMenuTrigger asChild>
                                                    <Button
                                                        variant='ghost'
                                                        size='sm'
                                                    >
                                                        <MoreHorizontal className='h-4 w-4' />
                                                    </Button>
                                                </DropdownMenuTrigger>
                                                <DropdownMenuContent align='end'>
                                                    <DropdownMenuItem onClick={() => handleEdit(user)}>
                                                        <Pencil className='h-4 w-4 mr-2' />
                                                        Edit
                                                    </DropdownMenuItem>
                                                    <DropdownMenuItem onClick={() => handleDelete(user.id)}>
                                                        <Trash2 className='h-4 w-4 mr-2' />
                                                        Delete
                                                    </DropdownMenuItem>
                                                </DropdownMenuContent>
                                            </DropdownMenu>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>

                        {usersData && usersData.totalPages > 1 && (
                            <div className='flex items-center justify-between'>
                                <div className='text-sm text-muted-foreground'>
                                    Page {usersData.page} of {usersData.totalPages} ({usersData.totalResults} total)
                                </div>
                                <div className='flex items-center gap-2'>
                                    <Button
                                        variant='outline'
                                        size='sm'
                                        onClick={() => setPage(p => Math.max(1, p - 1))}
                                        disabled={usersData.page <= 1}
                                    >
                                        Previous
                                    </Button>
                                    <Button
                                        variant='outline'
                                        size='sm'
                                        onClick={() => setPage(p => p + 1)}
                                        disabled={usersData.page >= usersData.totalPages}
                                    >
                                        Next
                                    </Button>
                                </div>
                            </div>
                        )}
                    </div>
                )}

                {/* Edit User Dialog */}
                <Dialog
                    open={!!editUser}
                    onOpenChange={open => !open && setEditUser(null)}
                >
                    <DialogContent>
                        <DialogHeader>
                            <DialogTitle>Edit User</DialogTitle>
                            <DialogDescription>Update user information and permissions</DialogDescription>
                        </DialogHeader>
                        <div className='space-y-4 mt-4'>
                            <div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
                                <div className='space-y-2'>
                                    <Label htmlFor='edit-name'>Full Name</Label>
                                    <Input
                                        id='edit-name'
                                        value={editForm.name}
                                        onChange={e =>
                                            setEditForm(prev => ({
                                                ...prev,
                                                name: e.target.value
                                            }))
                                        }
                                    />
                                </div>
                                <div className='space-y-2'>
                                    <Label htmlFor='edit-role'>Role</Label>
                                    <Select
                                        value={editForm.role}
                                        onValueChange={(value: UserRole) =>
                                            setEditForm(prev => ({
                                                ...prev,
                                                role: value
                                            }))
                                        }
                                    >
                                        <SelectTrigger>
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value='USER'>User</SelectItem>
                                            <SelectItem value='ADMIN'>Admin</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                            </div>
                            <div className='flex justify-end gap-2 pt-4'>
                                <Button
                                    variant='outline'
                                    onClick={() => setEditUser(null)}
                                >
                                    Cancel
                                </Button>
                                <Button
                                    onClick={handleUpdate}
                                    disabled={updateMutation.isPending}
                                >
                                    {updateMutation.isPending ? 'Updating...' : 'Update User'}
                                </Button>
                            </div>
                        </div>
                    </DialogContent>
                </Dialog>

                {/* Delete Confirmation Dialog */}
                <AlertDialog
                    open={!!deleteUserId}
                    onOpenChange={open => !open && setDeleteUserId(null)}
                >
                    <AlertDialogContent>
                        <AlertDialogHeader>
                            <AlertDialogTitle>Delete User</AlertDialogTitle>
                            <AlertDialogDescription>
                                Are you sure you want to delete this user? This action cannot be undone.
                            </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                            <AlertDialogAction
                                onClick={confirmDelete}
                                className='bg-destructive text-destructive-foreground hover:bg-destructive/90'
                            >
                                {deleteMutation.isPending ? 'Deleting...' : 'Delete'}
                            </AlertDialogAction>
                        </AlertDialogFooter>
                    </AlertDialogContent>
                </AlertDialog>
            </CardContent>
        </Card>
    );
};
