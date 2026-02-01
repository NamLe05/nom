import { Building2, Globe, Calendar, ChevronRight } from 'lucide-react';
import { Card } from '../ui';
import type { Client } from '../../types';
import { clsx } from 'clsx';

interface ClientListProps {
  clients: Client[];
  selectedClientId: string | null;
  onSelectClient: (clientId: string) => void;
}

export function ClientList({ clients, selectedClientId, onSelectClient }: ClientListProps) {
  if (clients.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-center">
        <div
          className="w-14 h-14 rounded-full flex items-center justify-center mb-4"
          style={{ backgroundColor: 'var(--color-bg-tertiary)' }}
        >
          <Building2 className="w-7 h-7" style={{ color: 'var(--color-text-muted)' }} />
        </div>
        <h3
          className="text-base font-medium mb-2"
          style={{ color: 'var(--color-text-primary)' }}
        >
          No clients yet
        </h3>
        <p
          className="text-sm max-w-sm"
          style={{ color: 'var(--color-text-muted)' }}
        >
          Add your first client to start building your meeting intelligence database.
        </p>
      </div>
    );
  }

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      {clients.map((client) => (
        <button
          key={client.id}
          onClick={() => onSelectClient(client.id)}
          className="text-left"
        >
          <Card
            hover
            className={clsx(
              'transition-all duration-150',
              selectedClientId === client.id && 'ring-2'
            )}
            style={selectedClientId === client.id ? { '--tw-ring-color': 'var(--color-accent)' } as React.CSSProperties : {}}
          >
            <div className="flex items-start justify-between">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <span
                    className={clsx(
                      'w-2 h-2 rounded-full flex-shrink-0',
                      client.status === 'active'
                        ? 'bg-green-500'
                        : client.status === 'prospect'
                          ? 'bg-yellow-500'
                          : 'bg-gray-500'
                    )}
                  />
                  <h3
                    className="font-medium text-sm truncate"
                    style={{ color: 'var(--color-text-primary)' }}
                  >
                    {client.name}
                  </h3>
                </div>

                {client.website && (
                  <div
                    className="flex items-center gap-1.5 text-xs mb-2"
                    style={{ color: 'var(--color-text-muted)' }}
                  >
                    <Globe className="w-3 h-3" />
                    <span className="truncate">{client.website}</span>
                  </div>
                )}

                {client.industry && (
                  <span
                    className="inline-block px-2 py-0.5 text-xs rounded"
                    style={{
                      backgroundColor: 'var(--color-bg-tertiary)',
                      color: 'var(--color-text-secondary)',
                    }}
                  >
                    {client.industry}
                  </span>
                )}
              </div>

              <ChevronRight
                className="w-4 h-4"
                style={{ color: 'var(--color-text-muted)' }}
              />
            </div>

            {client.lastContactedAt && (
              <div
                className="mt-3 pt-3 flex items-center gap-1.5 text-xs"
                style={{
                  borderTop: '1px solid var(--color-border)',
                  color: 'var(--color-text-muted)',
                }}
              >
                <Calendar className="w-3 h-3" />
                <span>
                  Last contact:{' '}
                  {new Date(client.lastContactedAt).toLocaleDateString()}
                </span>
              </div>
            )}
          </Card>
        </button>
      ))}
    </div>
  );
}
