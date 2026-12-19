import React, { useEffect, useState } from "react";
import { Button, Grid, TextField } from "@mui/material";
import { useDispatch, useSelector } from "react-redux";
import { DateTimePicker, LocalizationProvider } from "@mui/x-date-pickers";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import dayjs from "dayjs";
import AddIcon from "@mui/icons-material/Add";
import EventIcon from "@mui/icons-material/Event";

import {
  createEventAction,
  getRestaurnatsEvents,
} from "../../State/Customers/Restaurant/restaurant.action";
import EventCard from "./EventCard";
import {
  AppModal,
  EmptyState,
  ListSkeleton,
  SectionHeader,
  SubmitButton,
  useNotify,
} from "../../components/ui";
import { stagger } from "../../theme/motion";

const initialValues = {
  image: "",
  location: "",
  name: "",
  startedAt: null,
  endsAt: null,
};

/**
 * Restaurant events.
 *
 * Fixes:
 *  - The modal was a hardcoded `width: 400` Box with no maxHeight and no
 *    overflow, so five fields plus two date pickers overflowed vertically
 *    with no way to reach the submit button. AppModal scrolls.
 *  - Submitting never reset the form or closed the modal (both lines were
 *    commented out), so the user could not tell it had worked and could
 *    easily submit twice.
 *  - No validation at all, and no empty or loading state for the list.
 *  - `restaurant.restaurantsEvents.map` had no key.
 *  - Dropped an unused `DemoContainer` import from
 *    "@mui/x-date-pickers/internals/demo" — an internal path that is not
 *    part of the public API.
 */
const Events = () => {
  const dispatch = useDispatch();
  const { notify } = useNotify();

  const events = useSelector((store) => store.restaurant.restaurantsEvents);
  const loading = useSelector((store) => store.restaurant.loading);
  const usersRestaurant = useSelector(
    (store) => store.restaurant.usersRestaurant
  );
  const authJwt = useSelector((store) => store.auth.jwt);
  const jwt = authJwt || localStorage.getItem("jwt");
  const restaurantId = usersRestaurant?.id;

  const [openModal, setOpenModal] = useState(false);
  const [formValues, setFormValues] = useState(initialValues);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!restaurantId) return;
    dispatch(getRestaurnatsEvents({ restaurantId, jwt }));
  }, [dispatch, restaurantId, jwt]);

  const handleFormChange = (e) => {
    const { name, value } = e.target;
    setFormValues((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: undefined }));
  };

  /* The API stores these as preformatted display strings, so the format is
     preserved exactly as before to keep the contract unchanged. */
  const handleDateChange = (date, dateType) => {
    setFormValues((prev) => ({
      ...prev,
      [dateType]: dayjs(date).format("MMMM DD, YYYY hh:mm A"),
    }));
    if (errors[dateType]) {
      setErrors((prev) => ({ ...prev, [dateType]: undefined }));
    }
  };

  const handleSubmit = (event) => {
    event.preventDefault();

    const nextErrors = {};
    if (!formValues.name.trim()) nextErrors.name = "Event name is required";
    if (!formValues.location.trim()) nextErrors.location = "Location is required";
    if (!formValues.startedAt) nextErrors.startedAt = "Start date is required";
    if (!formValues.endsAt) nextErrors.endsAt = "End date is required";
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;

    if (!restaurantId) {
      notify("Your restaurant details are still loading — try again shortly.", "warning");
      return;
    }

    setSubmitting(true);
    dispatch(createEventAction({ data: formValues, restaurantId, jwt }));
    notify(`Event "${formValues.name.trim()}" created`, "success");
    setFormValues(initialValues);
    setSubmitting(false);
    setOpenModal(false);
  };

  const list = events || [];

  const renderBody = () => {
    if (loading && !list.length) return <ListSkeleton count={2} height={320} />;

    if (!list.length) {
      return (
        <EmptyState
          animation="empty-plate"
          title="No events yet"
          description="Create an event to promote an offer, a tasting night or a seasonal menu to your customers."
          actionLabel="Create an event"
          onAction={() => setOpenModal(true)}
        />
      );
    }

    return (
      <div className="flex flex-wrap gap-5">
        {list.map((item, index) => (
          <div className="stagger anim-fade-up" style={stagger(index)} key={item.id}>
            <EventCard item={item} />
          </div>
        ))}
      </div>
    );
  };

  return (
    <div className="admin-food-page p-5">
      <SectionHeader
        icon={<EventIcon />}
        eyebrow="Promotions"
        title="Events"
        className="admin-section-heading"
        as="h1"
        action={
          <Button
            onClick={() => setOpenModal(true)}
            variant="contained"
            startIcon={<AddIcon />}
            sx={{ px: 2.5, py: 1.1, flexShrink: 0 }}
          >
            Create event
          </Button>
        }
      />

      <div className="mt-6">{renderBody()}</div>

      <AppModal
        open={openModal}
        onClose={() => setOpenModal(false)}
        title="Create an event"
        description="Events show up on the customer Events page."
        maxWidth={520}
      >
        <form onSubmit={handleSubmit} noValidate>
          <Grid container spacing={2}>
            <Grid item xs={12}>
              <TextField
                name="name"
                label="Event name"
                variant="outlined"
                fullWidth
                autoFocus
                value={formValues.name}
                onChange={handleFormChange}
                error={Boolean(errors.name)}
                helperText={errors.name}
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                name="location"
                label="Location"
                variant="outlined"
                fullWidth
                value={formValues.location}
                onChange={handleFormChange}
                error={Boolean(errors.location)}
                helperText={errors.location}
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                name="image"
                label="Image URL"
                variant="outlined"
                fullWidth
                value={formValues.image}
                onChange={handleFormChange}
                helperText="Optional — a banner image for the event card."
              />
            </Grid>

            {/* One LocalizationProvider for both pickers, rather than one
                each. */}
            <LocalizationProvider dateAdapter={AdapterDayjs}>
              <Grid item xs={12} sm={6}>
                <DateTimePicker
                  label="Starts at"
                  value={formValues.startedAt ? dayjs(formValues.startedAt) : null}
                  onChange={(newValue) => handleDateChange(newValue, "startedAt")}
                  slotProps={{
                    textField: {
                      fullWidth: true,
                      error: Boolean(errors.startedAt),
                      helperText: errors.startedAt,
                    },
                  }}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <DateTimePicker
                  label="Ends at"
                  value={formValues.endsAt ? dayjs(formValues.endsAt) : null}
                  onChange={(newValue) => handleDateChange(newValue, "endsAt")}
                  slotProps={{
                    textField: {
                      fullWidth: true,
                      error: Boolean(errors.endsAt),
                      helperText: errors.endsAt,
                    },
                  }}
                />
              </Grid>
            </LocalizationProvider>

            <Grid item xs={12}>
              <SubmitButton loading={submitting} loadingText="Creating…">
                Create event
              </SubmitButton>
            </Grid>
          </Grid>
        </form>
      </AppModal>
    </div>
  );
};

export default Events;
