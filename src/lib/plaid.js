import { Configuration, PlaidApi, PlaidEnvironments } from 'plaid';

// TECH DEBT: PLAID_ENV controls which Plaid environment is used.
// Change from "sandbox" to "production" (and rotate PLAID_SECRET) before launch.
// See: https://plaid.com/docs/api/#api-host

const configuration = new Configuration({
  basePath: PlaidEnvironments[process.env.PLAID_ENV || 'sandbox'],
  baseOptions: {
    headers: {
      'PLAID-CLIENT-ID': process.env.PLAID_CLIENT_ID,
      'PLAID-SECRET': process.env.PLAID_SECRET,
    },
  },
});

export const plaidClient = new PlaidApi(configuration);
