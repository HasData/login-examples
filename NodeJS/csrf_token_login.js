const axios    = require('axios');
const cheerio  = require('cheerio');
const tough    = require('tough-cookie');
const { wrapper } = require('axios-cookiejar-support');

(async () => {
  const loginUrl     = 'URL';
  const protectedUrl = 'protected_URL';

  // The jar carries the session cookie from the GET to the POST, as requests.Session() does
  const jar    = new tough.CookieJar();
  const client = wrapper(axios.create({ jar }));

  const getResp = await client.get(loginUrl);
  const $       = cheerio.load(getResp.data);
  const csrf    = $('input[name="_token"]').attr('value');

  const payload = new URLSearchParams({
    email:    'admin@example.com',
    password: 'password',
    _token:   csrf
  });
  await client.post(loginUrl, payload.toString(), {
    headers: { 
      'Content-Type': 'application/x-www-form-urlencoded'
    }
  });

  const protectedResp = await client.get(protectedUrl);

  const $$ = cheerio.load(protectedResp.data);
  console.log($$('div.dashboard').text().trim());
})();
