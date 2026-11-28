import { Chip } from '@mui/material';
import type { Blog } from '../types';

/** Renders a Draft or Scheduled badge when a post is not yet publicly live. */
const PostStatusChip = ({ blog }: { blog: Pick<Blog, 'status' | 'publish_at'> }) => {
  if (blog.status === 'draft') {
    return <Chip label="Draft" size="small" color="warning" variant="outlined" />;
  }
  if (blog.publish_at && new Date(blog.publish_at) > new Date()) {
    return (
      <Chip
        label={`Scheduled · ${new Date(blog.publish_at).toLocaleString()}`}
        size="small"
        color="info"
        variant="outlined"
      />
    );
  }
  return null;
};

export default PostStatusChip;
