import { Box, Button, FormControl, InputLabel, MenuItem, Select, Stack, TextField } from '@mui/material';
import { Form, Formik, type FormikErrors } from 'formik';
import type { BlogInput } from '../api/endpoints';

const MAX_TITLE_LENGTH = 200;

/** Formats an ISO timestamp into the local YYYY-MM-DDTHH:mm string expected by datetime-local inputs. */
const toLocalDateTimeInput = (iso?: string): string => {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
};

const validate = (values: BlogInput): FormikErrors<BlogInput> => {
  const errors: FormikErrors<BlogInput> = {};
  const title = values.title.trim();
  if (!title) errors.title = 'Title is required';
  else if (title.length > MAX_TITLE_LENGTH) errors.title = `Title must be at most ${MAX_TITLE_LENGTH} characters`;
  if (!values.body.trim()) errors.body = 'Body is required';
  if (values.status === 'published' && values.publish_at) {
    const d = new Date(values.publish_at);
    if (Number.isNaN(d.getTime())) errors.publish_at = 'Invalid publish date/time';
  }
  return errors;
};

interface PostFormProps {
  initialValues: BlogInput;
  submitLabel: string;
  isPending: boolean;
  onSubmit: (values: BlogInput) => void;
  onCancel?: () => void;
  /** "compose" renders large borderless fields; "edit" renders labelled outlined fields. */
  variant: 'compose' | 'edit';
}

const PostForm = ({ initialValues, submitLabel, isPending, onSubmit, onCancel, variant }: PostFormProps) => {
  const compose = variant === 'compose';
  const normalizedInitial: BlogInput = {
    title: initialValues.title,
    body: initialValues.body,
    status: initialValues.status ?? 'published',
    publish_at: toLocalDateTimeInput(initialValues.publish_at),
  };

  return (
    <Formik
      initialValues={normalizedInitial}
      validate={validate}
      onSubmit={(values) => {
        const status = values.status ?? 'published';
        const publishAt =
          status === 'published' && values.publish_at
            ? new Date(values.publish_at).toISOString()
            : '';
        onSubmit({
          title: values.title.trim(),
          body: values.body,
          status,
          publish_at: publishAt,
        });
      }}
    >
      {({ values, errors, touched, handleChange, handleBlur }) => (
        <Form noValidate>
          <Stack spacing={3}>
            <TextField
              name="title"
              label={compose ? undefined : 'Title'}
              placeholder={compose ? 'Title' : undefined}
              variant={compose ? 'standard' : 'outlined'}
              fullWidth
              value={values.title}
              onChange={handleChange}
              onBlur={handleBlur}
              error={touched.title && Boolean(errors.title)}
              helperText={touched.title && errors.title}
              slotProps={compose ? { input: { style: { fontSize: '2.5rem', fontWeight: 700 } } } : undefined}
            />
            <TextField
              name="body"
              label={compose ? undefined : 'Body (Markdown supported)'}
              placeholder={compose ? 'Tell your story... (Markdown supported)' : undefined}
              variant={compose ? 'standard' : 'outlined'}
              multiline
              rows={15}
              fullWidth
              value={values.body}
              onChange={handleChange}
              onBlur={handleBlur}
              error={touched.body && Boolean(errors.body)}
              helperText={touched.body && errors.body}
              slotProps={compose ? { input: { style: { fontSize: '1.2rem', lineHeight: 1.6 } } } : undefined}
            />
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
              <FormControl sx={{ minWidth: 160 }}>
                <InputLabel id="post-status-label">Status</InputLabel>
                <Select
                  labelId="post-status-label"
                  name="status"
                  label="Status"
                  value={values.status ?? 'published'}
                  onChange={handleChange}
                >
                  <MenuItem value="published">Published</MenuItem>
                  <MenuItem value="draft">Draft</MenuItem>
                </Select>
              </FormControl>
              {values.status === 'published' && (
                <TextField
                  name="publish_at"
                  label="Schedule publish (optional)"
                  type="datetime-local"
                  value={values.publish_at ?? ''}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  error={touched.publish_at && Boolean(errors.publish_at)}
                  helperText={(touched.publish_at && errors.publish_at) || 'Leave blank to publish immediately'}
                  slotProps={{ inputLabel: { shrink: true } }}
                />
              )}
            </Stack>
            <Box sx={{ display: 'flex', gap: 2 }}>
              <Button type="submit" variant="contained" size={compose ? 'large' : 'medium'} disabled={isPending}>
                {isPending ? 'Saving...' : values.status === 'draft' ? 'Save Draft' : submitLabel}
              </Button>
              {onCancel && <Button onClick={onCancel} variant="outlined" disabled={isPending}>Cancel</Button>}
            </Box>
          </Stack>
        </Form>
      )}
    </Formik>
  );
};

export default PostForm;
