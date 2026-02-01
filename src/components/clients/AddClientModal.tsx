import { useState } from 'react';
import { Modal, ModalFooter, Button, Input } from '../ui';
import { useClientStore } from '../../stores';

interface AddClientModalProps {
  open: boolean;
  onClose: () => void;
}

export function AddClientModal({ open, onClose }: AddClientModalProps) {
  const { createClient, isLoading } = useClientStore();
  const [name, setName] = useState('');
  const [website, setWebsite] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!name.trim()) {
      setError('Client name is required');
      return;
    }

    try {
      await createClient({ name: name.trim(), website: website.trim() });
      handleClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create client');
    }
  };

  const handleClose = () => {
    setName('');
    setWebsite('');
    setError('');
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={handleClose}
      title="Add New Client"
      description="Enter client details to start researching and tracking."
      size="md"
    >
      <form onSubmit={handleSubmit}>
        <div className="space-y-4 pb-4">
          <Input
            label="Client Name"
            placeholder="Acme Corporation"
            value={name}
            onChange={(e) => setName(e.target.value)}
            error={error}
            autoFocus
          />

          <Input
            label="Website (optional)"
            placeholder="https://acme.com"
            value={website}
            onChange={(e) => setWebsite(e.target.value)}
            hint="Adding a website allows Nom to research the client automatically"
          />
        </div>

        <ModalFooter>
          <Button variant="ghost" onClick={handleClose} type="button">
            Cancel
          </Button>
          <Button type="submit" loading={isLoading}>
            Add Client
          </Button>
        </ModalFooter>
      </form>
    </Modal>
  );
}
