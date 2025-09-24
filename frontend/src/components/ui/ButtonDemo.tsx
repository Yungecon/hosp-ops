import React, { useState } from 'react';
import Button from './Button';
import IconButton from './IconButton';
import ButtonGroup from './ButtonGroup';
import { 
  Settings, 
  Download, 
  Trash2, 
  Plus, 
  ChevronRight, 
  Heart,
  Star,
  Share,
  Edit,
  Save
} from 'lucide-react';

const ButtonDemo: React.FC = () => {
  const [loading, setLoading] = useState<string | null>(null);

  const handleLoadingDemo = (buttonId: string) => {
    setLoading(buttonId);
    setTimeout(() => setLoading(null), 2000);
  };

  return (
    <div className="p-8 space-y-12 bg-background min-h-screen">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-4xl font-bold text-text-primary mb-2">Button Component Demo</h1>
        <p className="text-text-secondary mb-8">
          Comprehensive showcase of the modern Button component with all variants, sizes, and states.
        </p>

        {/* Variants Section */}
        <section className="space-y-6">
          <h2 className="text-2xl font-semibold text-text-primary">Variants</h2>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            <Button variant="primary">Primary</Button>
            <Button variant="secondary">Secondary</Button>
            <Button variant="ghost">Ghost</Button>
            <Button variant="danger">Danger</Button>
            <Button variant="success">Success</Button>
            <Button variant="warning">Warning</Button>
          </div>
        </section>

        {/* Sizes Section */}
        <section className="space-y-6">
          <h2 className="text-2xl font-semibold text-text-primary">Sizes</h2>
          <div className="flex flex-wrap items-center gap-4">
            <Button size="sm">Small</Button>
            <Button size="md">Medium</Button>
            <Button size="lg">Large</Button>
            <Button size="xl">Extra Large</Button>
          </div>
        </section>

        {/* With Icons Section */}
        <section className="space-y-6">
          <h2 className="text-2xl font-semibold text-text-primary">With Icons</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Button leftIcon={<Plus />}>Add Item</Button>
            <Button rightIcon={<ChevronRight />}>Continue</Button>
            <Button variant="secondary" leftIcon={<Download />}>Download</Button>
            <Button variant="danger" leftIcon={<Trash2 />}>Delete</Button>
            <Button variant="success" leftIcon={<Save />} rightIcon={<ChevronRight />}>
              Save & Continue
            </Button>
            <Button variant="ghost" leftIcon={<Settings />}>Settings</Button>
          </div>
        </section>

        {/* Loading States Section */}
        <section className="space-y-6">
          <h2 className="text-2xl font-semibold text-text-primary">Loading States</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Button 
              loading={loading === 'submit'}
              loadingText="Submitting..."
              onClick={() => handleLoadingDemo('submit')}
            >
              Submit Form
            </Button>
            <Button 
              variant="secondary"
              loading={loading === 'save'}
              loadingText="Saving..."
              onClick={() => handleLoadingDemo('save')}
            >
              Save Changes
            </Button>
            <Button 
              variant="danger"
              loading={loading === 'delete'}
              onClick={() => handleLoadingDemo('delete')}
            >
              Delete Item
            </Button>
            <Button 
              variant="success"
              loading={loading === 'upload'}
              loadingText="Uploading..."
              leftIcon={<Download />}
              onClick={() => handleLoadingDemo('upload')}
            >
              Upload File
            </Button>
          </div>
        </section>

        {/* Disabled States Section */}
        <section className="space-y-6">
          <h2 className="text-2xl font-semibold text-text-primary">Disabled States</h2>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            <Button disabled>Disabled Primary</Button>
            <Button variant="secondary" disabled>Disabled Secondary</Button>
            <Button variant="ghost" disabled>Disabled Ghost</Button>
            <Button variant="danger" disabled leftIcon={<Trash2 />}>
              Disabled Danger
            </Button>
          </div>
        </section>

        {/* Full Width Section */}
        <section className="space-y-6">
          <h2 className="text-2xl font-semibold text-text-primary">Full Width</h2>
          <div className="space-y-3">
            <Button fullWidth>Full Width Primary</Button>
            <Button variant="secondary" fullWidth leftIcon={<Settings />}>
              Full Width with Icon
            </Button>
          </div>
        </section>

        {/* Icon Buttons Section */}
        <section className="space-y-6">
          <h2 className="text-2xl font-semibold text-text-primary">Icon Buttons</h2>
          <div className="space-y-4">
            <div className="flex flex-wrap gap-3">
              <IconButton icon={<Heart />} aria-label="Like" />
              <IconButton icon={<Star />} aria-label="Favorite" variant="primary" />
              <IconButton icon={<Share />} aria-label="Share" variant="secondary" />
              <IconButton icon={<Edit />} aria-label="Edit" variant="ghost" />
              <IconButton icon={<Trash2 />} aria-label="Delete" variant="danger" />
            </div>
            
            <div className="flex flex-wrap gap-3">
              <IconButton icon={<Settings />} aria-label="Settings" size="sm" />
              <IconButton icon={<Settings />} aria-label="Settings" size="md" />
              <IconButton icon={<Settings />} aria-label="Settings" size="lg" />
              <IconButton icon={<Settings />} aria-label="Settings" size="xl" />
            </div>
          </div>
        </section>

        {/* Button Groups Section */}
        <section className="space-y-6">
          <h2 className="text-2xl font-semibold text-text-primary">Button Groups</h2>
          <div className="space-y-6">
            <div>
              <h3 className="text-lg font-medium text-text-primary mb-3">Horizontal Group</h3>
              <ButtonGroup>
                <Button variant="secondary">Previous</Button>
                <Button>Next</Button>
                <Button variant="ghost">Cancel</Button>
              </ButtonGroup>
            </div>
            
            <div>
              <h3 className="text-lg font-medium text-text-primary mb-3">Vertical Group</h3>
              <ButtonGroup orientation="vertical" spacing="md">
                <Button leftIcon={<Plus />}>Create New</Button>
                <Button variant="secondary" leftIcon={<Download />}>Import</Button>
                <Button variant="ghost" leftIcon={<Settings />}>Settings</Button>
              </ButtonGroup>
            </div>

            <div>
              <h3 className="text-lg font-medium text-text-primary mb-3">Action Group</h3>
              <ButtonGroup spacing="lg">
                <IconButton icon={<Heart />} aria-label="Like" />
                <IconButton icon={<Star />} aria-label="Favorite" />
                <IconButton icon={<Share />} aria-label="Share" />
                <Button variant="primary" leftIcon={<Plus />}>
                  Add to Collection
                </Button>
              </ButtonGroup>
            </div>
          </div>
        </section>

        {/* Interactive Examples Section */}
        <section className="space-y-6">
          <h2 className="text-2xl font-semibold text-text-primary">Interactive Examples</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="card p-6">
              <h3 className="text-lg font-medium text-text-primary mb-4">Form Actions</h3>
              <ButtonGroup orientation="vertical" spacing="md">
                <Button fullWidth leftIcon={<Save />}>Save Draft</Button>
                <Button variant="secondary" fullWidth>Preview</Button>
                <ButtonGroup>
                  <Button variant="ghost">Cancel</Button>
                  <Button>Publish</Button>
                </ButtonGroup>
              </ButtonGroup>
            </div>

            <div className="card p-6">
              <h3 className="text-lg font-medium text-text-primary mb-4">Toolbar Actions</h3>
              <div className="space-y-4">
                <ButtonGroup>
                  <IconButton icon={<Edit />} aria-label="Edit" />
                  <IconButton icon={<Star />} aria-label="Favorite" />
                  <IconButton icon={<Share />} aria-label="Share" />
                  <IconButton icon={<Trash2 />} aria-label="Delete" variant="danger" />
                </ButtonGroup>
                <Button fullWidth variant="primary" leftIcon={<Plus />}>
                  Add New Item
                </Button>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};

export default ButtonDemo;