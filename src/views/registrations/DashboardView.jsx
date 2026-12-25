// Found by email, not user id, so a sign-up made before the account still shows.
// RegistrationService.canEdit decides the edit window; this page doesn't measure it.
import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Trophy, Inbox, ArrowRight } from "lucide-react";
import {
  Alert,
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  Button,
} from "@bradley-t-t/sunday-design-system";
import DashboardShell from "../../components/layout/DashboardShell";
import SEO from "../../components/seo/SEO";
import { PAGE_SEO } from "../../constants/seo/SEOConstants";
import { useAuth } from "../../hooks/auth/useAuth";
import RegistrationService from "../../services/registrations/RegistrationService";
import { SHIRT_PRICE } from "../../constants/camps/CampConstants";
import { actionClass } from "../../utils/ui/ActionClassUtility";
import { LoadingRegion } from "../../components/ui/Skeleton";
import { SplitText } from "../../components/reactbits";
import RegistrationCard from "./parts/RegistrationCard";

// Stands in for a registration while loading, so the real card renders with empty values.
const AWAITED = {};

const DashboardHeader = () => (
  <header>
    <span className="eyebrow">
      <Trophy className="h-3.5 w-3.5" aria-hidden="true" /> My Roster
    </span>
    <h1 className="display mt-6 text-4xl text-ds-text sm:text-5xl lg:text-6xl">
      <SplitText text="My Dashboard." splitType="chars" delay={35} />
    </h1>
    <p className="body-copy mt-4 max-w-measure text-lg text-ds-text-muted">
      View and manage your camp sign-ups.
    </p>
  </header>
);

const EmptyDashboard = () => (
  <div className="mt-10 rounded-ds-lg border-rule border-dashed border-ds-border-strong bg-ds-bg-elevated p-12 text-center">
    <Inbox className="mx-auto h-7 w-7 text-ds-text-faint" aria-hidden="true" />
    <h2 className="display mt-5 text-3xl text-ds-text">Nothing on your roster</h2>
    <p className="body-copy mx-auto mt-3 max-w-md text-ds-text-muted">
      Sign a camper up and they are on the roster straight away. Shirt orders and payment status
      show here once they are.
    </p>
    <Link to="/register" className={actionClass({ className: "mt-7" })}>
      Sign Up Now <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
    </Link>
  </div>
);

const DashboardView = () => {
  const { user } = useAuth();
  const [registrations, setRegistrations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState(null);
  const [editForm, setEditForm] = useState({});
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    loadRegistrations();
    // Load once at mount: loadRegistrations is new each render, so listing it refetches forever.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const loadRegistrations = async () => {
    try {
      const { data } = await RegistrationService.getRegistrationsByEmail(user.email);
      setRegistrations(data || []);
    } catch {
      setError("Failed to load registrations");
    } finally {
      setLoading(false);
    }
  };

  const startEditing = (registration) => {
    setEditingId(registration.id);
    setEditForm({
      kid_name: registration.kid_name,
      age: registration.age,
      nickname: registration.nickname || "",
      shirt_size: registration.shirt_size,
      shirt_quantity: registration.shirt_quantity,
      parent_name: registration.parent_name,
      parent_phone: registration.parent_phone,
      emergency_name: registration.emergency_name,
      emergency_phone: registration.emergency_phone,
      emergency_relation: registration.emergency_relation,
      cashapp_username: registration.cashapp_username || "",
    });
  };

  const cancelEditing = () => {
    setEditingId(null);
    setEditForm({});
  };

  const handleEditChange = (event) => {
    const { name, value } = event.target;
    setEditForm((prev) => ({ ...prev, [name]: value }));
  };

  const setEditField = (name, value) => setEditForm((prev) => ({ ...prev, [name]: value }));

  const saveEdit = async (id) => {
    setSaving(true);
    try {
      const updates = {
        kid_name: editForm.kid_name,
        age: parseInt(editForm.age),
        nickname: editForm.nickname || null,
        shirt_size: editForm.shirt_size,
        shirt_quantity: parseInt(editForm.shirt_quantity),
        total_cost: parseInt(editForm.shirt_quantity) * SHIRT_PRICE,
        parent_name: editForm.parent_name,
        parent_phone: editForm.parent_phone,
        emergency_name: editForm.emergency_name,
        emergency_phone: editForm.emergency_phone,
        emergency_relation: editForm.emergency_relation,
        cashapp_username: editForm.cashapp_username || null,
      };
      const { error: updateError } = await RegistrationService.updateRegistration(id, updates);
      if (updateError) throw updateError;
      await loadRegistrations();
      cancelEditing();
    } catch {
      setError("Failed to update registration");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    setDeleting(true);
    try {
      const { error: deleteError } = await RegistrationService.deleteRegistration(id);
      if (deleteError) throw deleteError;
      setConfirmDelete(null);
      await loadRegistrations();
    } catch {
      setError("Failed to delete registration");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <DashboardShell active="dashboard">
      <SEO {...PAGE_SEO.dashboard} />
      <div className="mx-auto w-full max-w-[1160px] px-5 py-10 sm:px-8 sm:py-14 lg:px-10">
        <DashboardHeader />

        <div role="status" aria-live="polite">
          {error && (
            <Alert tone="danger" className="mt-6" onDismiss={() => setError("")}>
              {error}
            </Alert>
          )}
        </div>

        {loading ? (
          <LoadingRegion label="Loading your sign-ups" className="mt-10">
            <RegistrationCard reg={AWAITED} loading />
          </LoadingRegion>
        ) : registrations.length === 0 ? (
          <EmptyDashboard />
        ) : (
          <div className="animate-fade-in-up mt-10 space-y-8">
            {registrations.map((reg) => (
              <RegistrationCard
                key={reg.id}
                reg={reg}
                isEditing={editingId === reg.id}
                editForm={editForm}
                saving={saving}
                onSave={() => saveEdit(reg.id)}
                onCancel={cancelEditing}
                onEdit={() => startEditing(reg)}
                onDelete={() => setConfirmDelete(reg)}
                onEditChange={handleEditChange}
                onEditField={setEditField}
              />
            ))}
          </div>
        )}
      </div>

      <Dialog
        open={Boolean(confirmDelete)}
        onOpenChange={(open) => !open && setConfirmDelete(null)}
      >
        <DialogContent size="sm">
          <DialogHeader>
            <DialogTitle>Delete sign-up?</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete the sign-up for{" "}
              <span className="font-semibold text-ds-text">{confirmDelete?.kid_name}</span>? This
              can’t be undone. If you’ve already paid, contact us for a refund.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="secondary" className="control" onClick={() => setConfirmDelete(null)}>
              Cancel
            </Button>
            <Button
              variant="danger"
              className="control"
              loading={deleting}
              onClick={() => handleDelete(confirmDelete.id)}
            >
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </DashboardShell>
  );
};

export default DashboardView;
