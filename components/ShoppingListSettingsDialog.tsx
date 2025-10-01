import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from './Dialog';
import { Button } from './Button';
import { Input } from './Input';
import { Textarea } from './Textarea';
import { useDeleteShoppingList } from '../helpers/useShopping';
import { useNavigate } from 'react-router-dom';
import { ShoppingListDetails } from '../endpoints/shopping_list/details_GET.schema';
import { toast } from 'sonner';
import { Trash2, Archive, Edit3, Save, X } from 'lucide-react';
import styles from './ShoppingListSettingsDialog.module.css';

const editListSchema = z.object({
  name: z.string().trim().min(1, "List name cannot be empty.").max(100, "List name must be 100 characters or less"),
  description: z.string().trim().max(500, "Description must be 500 characters or less").optional(),
});

type EditListForm = z.infer<typeof editListSchema>;

interface ShoppingListSettingsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  listDetails: ShoppingListDetails;
  onListUpdated?: (updatedList: Partial<ShoppingListDetails>) => void;
}

export function ShoppingListSettingsDialog({
  open,
  onOpenChange,
  listDetails,
  onListUpdated,
}: ShoppingListSettingsDialogProps) {
  const [activeTab, setActiveTab] = useState<'edit' | 'manage'>('edit');
  const [isEditing, setIsEditing] = useState(false);
  const navigate = useNavigate();

  const deleteListMutation = useDeleteShoppingList();

  const {
    register,
    handleSubmit,
    formState: { errors, isDirty },
    reset,
  } = useForm<EditListForm>({
    resolver: zodResolver(editListSchema),
    defaultValues: {
      name: listDetails.name,
      description: listDetails.description || '',
    },
  });

  const handleEditSubmit = async (data: EditListForm) => {
    // TODO: Implement list update endpoint
    console.log('Update list with:', data);
    toast.info('List editing functionality will be available soon.');
    
    // Mock successful update for now
    onListUpdated?.({
      name: data.name,
      description: data.description || null,
    });
    
    setIsEditing(false);
    reset(data);
  };

  const handleArchiveToggle = async () => {
    // TODO: Implement archive/unarchive endpoint
    const action = listDetails.isArchived ? 'unarchive' : 'archive';
    console.log(`${action} list:`, listDetails.id);
    toast.info(`List ${action} functionality will be available soon.`);
    
    // Mock successful archive toggle for now
    onListUpdated?.({
      isArchived: !listDetails.isArchived,
    });
  };

  const handleDeleteList = async () => {
    if (!window.confirm('Are you sure you want to delete this list? This action cannot be undone.')) {
      return;
    }

    try {
      await deleteListMutation.mutateAsync({ shoppingListId: listDetails.id });
      toast.success('Shopping list deleted successfully.');
      navigate('/shopping');
    } catch (error) {
      // Error handling is done in the mutation
    }
  };

  const handleCancel = () => {
    reset({
      name: listDetails.name,
      description: listDetails.description || '',
    });
    setIsEditing(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className={styles.dialog}>
        <DialogHeader>
          <DialogTitle>List Settings</DialogTitle>
        </DialogHeader>
        
        <div className={styles.tabs}>
          <button
            type="button"
            className={`${styles.tab} ${activeTab === 'edit' ? styles.activeTab : ''}`}
            onClick={() => setActiveTab('edit')}
          >
            <Edit3 size={16} />
            Edit Details
          </button>
          <button
            type="button"
            className={`${styles.tab} ${activeTab === 'manage' ? styles.activeTab : ''}`}
            onClick={() => setActiveTab('manage')}
          >
            <Archive size={16} />
            Manage List
          </button>
        </div>

        <div className={styles.content}>
          {activeTab === 'edit' && (
            <form onSubmit={handleSubmit(handleEditSubmit)} className={styles.form}>
              <div className={styles.field}>
                <label htmlFor="name" className={styles.label}>
                  List Name
                </label>
                <Input
                  id="name"
                  {...register('name')}
                  disabled={!isEditing}
                  className={errors.name ? styles.errorInput : ''}
                />
                {errors.name && (
                  <span className={styles.error}>{errors.name.message}</span>
                )}
              </div>

              <div className={styles.field}>
                <label htmlFor="description" className={styles.label}>
                  Description
                </label>
                <Textarea
                  id="description"
                  {...register('description')}
                  disabled={!isEditing}
                  rows={3}
                  placeholder="Add a description for your list..."
                  className={errors.description ? styles.errorInput : ''}
                />
                {errors.description && (
                  <span className={styles.error}>{errors.description.message}</span>
                )}
              </div>

              <div className={styles.formActions}>
                {!isEditing ? (
                  <Button
                    type="button"
                    onClick={() => setIsEditing(true)}
                    variant="secondary"
                  >
                    <Edit3 size={16} />
                    Edit List
                  </Button>
                ) : (
                  <>
                    <Button
                      type="button"
                      onClick={handleCancel}
                      variant="ghost"
                    >
                      <X size={16} />
                      Cancel
                    </Button>
                    <Button
                      type="submit"
                      disabled={!isDirty}
                    >
                      <Save size={16} />
                      Save Changes
                    </Button>
                  </>
                )}
              </div>
            </form>
          )}

          {activeTab === 'manage' && (
            <div className={styles.manageSection}>
              <div className={styles.manageOption}>
                <div className={styles.optionInfo}>
                  <h4 className={styles.optionTitle}>
                    {listDetails.isArchived ? 'Unarchive List' : 'Archive List'}
                  </h4>
                  <p className={styles.optionDescription}>
                    {listDetails.isArchived
                      ? 'Move this list back to your active lists'
                      : 'Hide this list from your active lists without deleting it'}
                  </p>
                </div>
                <Button
                  onClick={handleArchiveToggle}
                  variant="secondary"
                >
                  <Archive size={16} />
                  {listDetails.isArchived ? 'Unarchive' : 'Archive'}
                </Button>
              </div>

              <div className={styles.manageOption}>
                <div className={styles.optionInfo}>
                  <h4 className={styles.optionTitle}>Delete List</h4>
                  <p className={styles.optionDescription}>
                    Permanently delete this list and all its items. This action cannot be undone.
                  </p>
                </div>
                <Button
                  onClick={handleDeleteList}
                  variant="destructive"
                  disabled={deleteListMutation.isPending}
                >
                  <Trash2 size={16} />
                  {deleteListMutation.isPending ? 'Deleting...' : 'Delete List'}
                </Button>
              </div>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}