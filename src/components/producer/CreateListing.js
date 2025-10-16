// Basic form for creating a new project
import React from 'react';

const CreateListing = () => (
  <div>
    <h3>Create a New Listing</h3>
    <form>
      <input placeholder="Title" />
      {/* Add all other form fields here */}
      <button type="submit">Create</button>
    </form>
  </div>
);

export default CreateListing;