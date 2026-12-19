// Admin GraphQL operations used by the copy scripts (validated against the Admin API).

export const SOURCE_METAOBJECTS = `query SourceMetaobjects($type: String!, $after: String) {
  metaobjects(type: $type, first: 100, after: $after) {
    pageInfo { hasNextPage endCursor }
    nodes {
      id handle type displayName
      capabilities { publishable { status } }
      fields { key type value }
    }
  }
}`;

export const SOURCE_FILES = `query SourceFiles($ids: [ID!]!) {
  nodes(ids: $ids) {
    id
    ... on MediaImage { alt image { url altText } }
    ... on Video { alt sources { url mimeType } }
    ... on GenericFile { alt url }
  }
}`;

export const SOURCE_PRODUCTS = `query SourceProducts($after: String) {
  products(first: 10, after: $after) {
    pageInfo { hasNextPage endCursor }
    nodes {
      id handle title descriptionHtml vendor productType tags status
      seo { title description }
      options { name position optionValues { name } }
      variants(first: 100) {
        nodes {
          title price compareAtPrice sku taxable inventoryPolicy
          selectedOptions { name value }
          inventoryItem { tracked requiresShipping }
        }
      }
      media(first: 50) {
        nodes { id mediaContentType alt ... on MediaImage { image { url altText } } }
      }
      metafields(first: 50) { nodes { namespace key type value } }
    }
  }
}`;

export const SOURCE_COLLECTIONS = `query SourceCollections($after: String) {
  collections(first: 50, after: $after) {
    pageInfo { hasNextPage endCursor }
    nodes {
      id handle title descriptionHtml sortOrder
      seo { title description }
      image { url altText }
      ruleSet { appliedDisjunctively rules { column relation condition } }
      products(first: 250) { nodes { id } }
      metafields(first: 10) { nodes { namespace key type value } }
    }
  }
}`;

export const SOURCE_PAGES = `query SourcePages($after: String) {
  pages(first: 50, after: $after) {
    pageInfo { hasNextPage endCursor }
    nodes { id handle title body isPublished templateSuffix }
  }
}`;

export const SOURCE_METAFIELD_DEFINITIONS = `query SourceMetafieldDefinitions($ownerType: MetafieldOwnerType!) {
  metafieldDefinitions(ownerType: $ownerType, first: 100) {
    nodes {
      namespace key name description ownerType
      type { name }
      validations { name value }
      access { storefront }
    }
  }
}`;

export const SOURCE_METAOBJECT_DEFINITIONS = `query SourceMetaobjectDefinitions {
  metaobjectDefinitions(first: 100) {
    nodes {
      id type name description displayNameKey metaobjectsCount
      access { admin storefront }
      capabilities {
        publishable { enabled }
        translatable { enabled }
        renderable { enabled }
        onlineStore { enabled }
      }
      fieldDefinitions {
        key name description required
        type { name }
        validations { name value }
      }
    }
  }
}`;
