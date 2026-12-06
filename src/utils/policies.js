import { BUSINESS } from './business'

// Policy copy lives here so it can be edited without touching the page layout.
// Sections: { h: heading, p: [paragraphs], list: [bullet points] }
const UPDATED = 'October 2026'
const contactLine = `Write to us at ${BUSINESS.email} or call ${BUSINESS.phone} (${BUSINESS.hours}).`

export const POLICIES = {
  shipping: {
    path: '/shipping-policy',
    title: 'Shipping Policy',
    short: 'Shipping',
    updated: UPDATED,
    intro: 'Every piece is handcrafted, carefully packed and shipped with tracking. This policy explains how and when your order reaches you.',
    sections: [
      {
        h: 'Where we deliver',
        p: ['We deliver to addresses across India. The delivery options available for your pincode, with their charges and estimated delivery days, are shown at checkout before you pay.'],
      },
      {
        h: 'Dispatch and delivery time',
        p: ['Most in-stock items are packed and dispatched within 2–5 business days of payment confirmation. Pieces that are made to order or customised take longer, and we will tell you the expected time before you commit.'],
        list: [
          'Standard insured delivery: 3–5 business days across India after dispatch (typically 2–3 within Odisha and 4–5 elsewhere).',
          'Express delivery: 1–2 business days where offered at checkout.',
          'Remote or hard-to-reach pincodes, public holidays, weather and courier delays can add time.',
        ],
      },
      {
        h: 'Shipping charges',
        p: ['The shipping fee for your order is calculated at checkout based on the delivery option you choose. Orders above the free-shipping value shown at checkout ship free.'],
      },
      {
        h: 'Tracking your order',
        p: ['Once your order is handed to the courier, the courier name and tracking number appear under My Orders and in your order update emails. Please make sure your mobile number and address are correct so the courier can reach you.'],
      },
      {
        h: 'Packaging and transit damage',
        p: [
          'Handcrafted items are wrapped and packed to protect them in transit, and shipments are insured. Please photograph or record the parcel while opening it.',
          'If an item arrives damaged, follow our Return & Refund Policy. Report it within 7 days of delivery.',
        ],
      },
      {
        h: 'Failed deliveries',
        p: ['If the courier cannot deliver after repeated attempts because of an incorrect address or no response, the parcel may be returned to us. We will contact you to re-ship it, and the shipping charge for re-shipping may apply.'],
      },
      { h: 'Contact', p: [contactLine] },
    ],
  },

  refund: {
    path: '/return-refund-policy',
    title: 'Return & Refund Policy',
    short: 'Returns & Refunds',
    updated: UPDATED,
    intro: 'We want you to love what you receive. If something is not right, this is how we put it right.',
    sections: [
      {
        h: '7-day replacement',
        p: ['If an item arrives damaged, defective or is not the item you ordered, tell us within 7 days of delivery and we will arrange a replacement or a full refund.'],
      },
      {
        h: 'Natural variation is not a defect',
        p: ['Each piece is made by hand from natural materials, so small differences in colour, weave, motif, size and finish are part of its character and are not treated as defects.'],
      },
      {
        h: 'How to request a return',
        list: [
          'Sign in, open My Orders and choose the delivered order, then request a return and tell us what is wrong. You can also write to us at the email below.',
          'Attach clear photos of the item and the packaging. For transit damage, photos of the outer parcel help us claim with the courier.',
          'We review the request and tell you the decision by email.',
          'If approved, we arrange the pickup or tell you how to send the item back. Please keep it in its original packaging with any tags and the Certificate of Authenticity.',
        ],
      },
      {
        h: 'Items we cannot take back',
        list: [
          'Customised or made-to-order pieces, unless they arrive damaged or defective.',
          'Items damaged through use, misuse, washing or improper care after delivery.',
          'Requests made after the 7-day window.',
        ],
      },
      {
        h: 'Refunds',
        p: [
          'Approved refunds are paid to the original payment method. After we receive and inspect the returned item, the refund is initiated within 5–7 business days, and your bank or card issuer may take a few more days to show it.',
          'Where you choose a replacement instead, we ship it at no extra charge.',
        ],
      },
      {
        h: 'Cancelling an order',
        p: ['You can cancel an order from My Orders while it has not yet been dispatched. Once it has shipped, please use the return process after delivery.'],
      },
      { h: 'Contact', p: [contactLine] },
    ],
  },

  privacy: {
    path: '/privacy-policy',
    title: 'Privacy Policy',
    short: 'Privacy',
    updated: UPDATED,
    intro: `${BUSINESS.name} respects your privacy. This policy explains what personal information we collect when you use this website, why, and the choices you have.`,
    sections: [
      {
        h: 'Information we collect',
        list: [
          'Account details: your name, email address, mobile number and password (stored in encrypted form).',
          'Order details: delivery addresses, the items you buy, order and payment status, and your order history.',
          'Messages: what you send us through the contact form, email or WhatsApp.',
          'Technical data: your IP address, browser and device information, and sign-in activity, used to keep accounts secure and the site working.',
        ],
      },
      {
        h: 'Payments',
        p: ['Payments are processed by our payment gateway partners (such as Razorpay and Cashfree). Card, UPI and bank details are entered on the gateway’s secure screen and are not stored on our servers. We receive only the payment status and reference needed to confirm your order.'],
      },
      {
        h: 'How we use your information',
        list: [
          'To create and secure your account, including verifying your email address.',
          'To process orders, take payment, arrange delivery and issue GST invoices.',
          'To send order updates, account emails and replies to your queries.',
          'To handle returns, refunds and complaints.',
          'To prevent fraud and misuse, and to meet legal and tax obligations.',
        ],
      },
      {
        h: 'Who we share it with',
        p: ['We share only what is needed with service providers who help us run the store: payment gateways, courier and logistics partners (for delivery), and email service providers. We do not sell your personal information. We may disclose information when the law requires it or to protect our rights and users.'],
      },
      {
        h: 'Cookies and local storage',
        p: ['The site uses your browser’s storage to keep you signed in, remember your cart and improve speed. If you choose “remember me”, a sign-in token is kept on your device until you sign out. You can clear this at any time from your browser settings.'],
      },
      {
        h: 'Keeping your data safe, and for how long',
        p: ['We use encrypted connections, hashed passwords and access controls to protect your data. We keep order and invoice records for as long as the law requires, and other information only as long as it is needed for the purposes above.'],
      },
      {
        h: 'Your choices',
        p: ['You can view and update your name, mobile number and saved addresses from My Account. You may also ask us to correct or delete your personal information, subject to records we must keep by law, by writing to the email below.'],
      },
      {
        h: 'Children',
        p: ['This website is intended for adults. We do not knowingly collect personal information from children under 18.'],
      },
      {
        h: 'Grievances and contact',
        p: [`For privacy questions or complaints, contact our Grievance Officer at ${BUSINESS.email} or ${BUSINESS.phone} (${BUSINESS.hours}). We acknowledge complaints promptly and aim to resolve them within 30 days.`],
      },
      {
        h: 'Changes to this policy',
        p: ['We may update this policy from time to time. The date at the top shows when it was last changed.'],
      },
    ],
  },

  terms: {
    path: '/terms-and-conditions',
    title: 'Terms & Conditions',
    short: 'Terms',
    updated: UPDATED,
    intro: `These terms apply when you browse or buy from this website, operated by ${BUSINESS.name} (${BUSINESS.tagline}). By using the site or placing an order you agree to them.`,
    sections: [
      {
        h: 'Who we are',
        p: [`${BUSINESS.name} (${BUSINESS.tagline}) is located at ${BUSINESS.address}.`],
      },
      {
        h: 'Your account',
        p: ['You need an account to place orders. You must give accurate details and verify your email address before you can sign in. Keep your password confidential; you are responsible for activity on your account. You must be 18 or older, or use the site under the supervision of a parent or guardian.'],
      },
      {
        h: 'Products and descriptions',
        p: ['Our products are handmade by artisans, so each piece is unique and may differ slightly from the photographs in colour, size and finish. We take care to describe materials, craft and origin accurately, and every order ships with a Certificate of Authenticity where applicable.'],
      },
      {
        h: 'Prices and taxes',
        p: ['All prices are in Indian Rupees (INR) and include GST unless stated otherwise. Shipping charges, if any, are shown at checkout before you pay. We may change prices and correct errors; a corrected price will be shown before you confirm the order.'],
      },
      {
        h: 'Placing an order and payment',
        p: [
          'Your order is a request to buy. It is confirmed once payment succeeds and you receive an order confirmation. Payments are made through secure payment gateways.',
          'Stock is held for a limited time while payment is pending. We may cancel an order if an item is unavailable, a price was shown wrongly or we suspect fraud, and we will refund anything you have paid.',
        ],
      },
      {
        h: 'Shipping, returns and refunds',
        p: ['Delivery, returns, replacements and refunds are governed by our Shipping Policy and Return & Refund Policy, which form part of these terms.'],
      },
      {
        h: 'Acceptable use',
        p: ['You agree not to misuse the site: no unlawful activity, attempts to break or overload the service, scraping, or posting false or harmful content, and no attempts to access other people’s accounts.'],
      },
      {
        h: 'Intellectual property',
        p: ['The site’s text, photographs, designs, logos and layout belong to us or our artisans and partners. You may not copy or use them commercially without written permission.'],
      },
      {
        h: 'Limitation of liability',
        p: ['To the extent the law permits, we are not liable for indirect or consequential loss arising from use of the site. Our total liability for any order is limited to the amount you paid for it. Nothing here limits your rights under Indian consumer protection law.'],
      },
      {
        h: 'Governing law',
        p: ['These terms are governed by the laws of India. Courts at Bhubaneswar, Odisha have jurisdiction over disputes, subject to your statutory consumer rights.'],
      },
      { h: 'Contact', p: [contactLine] },
    ],
  },
}

export const POLICY_LINKS = Object.values(POLICIES).map(({ path, short }) => ({ path, label: short }))
