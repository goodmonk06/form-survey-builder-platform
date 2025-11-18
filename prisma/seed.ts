import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  console.log('🌱 Starting database seed...')

  // Create demo user
  const user = await prisma.user.upsert({
    where: { id: 'default-user' },
    update: {},
    create: {
      id: 'default-user',
      email: 'demo@formbuilder.com',
      name: 'Demo User',
    },
  })

  console.log('✅ Created user:', user.email)

  // Seed Form 1: Customer Feedback Survey
  const customerFeedback = await prisma.form.upsert({
    where: { id: 'form-customer-feedback' },
    update: {},
    create: {
      id: 'form-customer-feedback',
      publicId: 'customer-feedback-2024',
      ownerId: user.id,
      title: 'Customer Satisfaction Survey',
      description: 'Help us improve our service by sharing your feedback',
      status: 'PUBLISHED',
      configJson: {
        questions: [
          {
            id: 'q1',
            type: 'rating',
            label: 'How satisfied are you with our service?',
            required: true,
          },
          {
            id: 'q2',
            type: 'radio',
            label: 'How likely are you to recommend us to a friend?',
            required: true,
            options: ['Very likely', 'Likely', 'Neutral', 'Unlikely', 'Very unlikely'],
          },
          {
            id: 'q3',
            type: 'checkbox',
            label: 'Which features do you use most? (Select all that apply)',
            required: false,
            options: ['Form Builder', 'Analytics', 'Public Forms', 'Email Notifications'],
          },
          {
            id: 'q4',
            type: 'textarea',
            label: 'What can we improve?',
            required: false,
            placeholder: 'Share your suggestions...',
          },
          {
            id: 'q5',
            type: 'email',
            label: 'Email (optional, for follow-up)',
            required: false,
            placeholder: 'your@email.com',
          },
        ],
      },
    },
  })

  console.log('✅ Created form:', customerFeedback.title)

  // Seed Form 2: Event Registration
  const eventRegistration = await prisma.form.upsert({
    where: { id: 'form-event-registration' },
    update: {},
    create: {
      id: 'form-event-registration',
      publicId: 'tech-conference-2024',
      ownerId: user.id,
      title: 'Tech Conference 2024 Registration',
      description: 'Register for the annual tech conference',
      status: 'PUBLISHED',
      configJson: {
        questions: [
          {
            id: 'q1',
            type: 'text',
            label: 'Full Name',
            required: true,
            placeholder: 'John Doe',
          },
          {
            id: 'q2',
            type: 'email',
            label: 'Email Address',
            required: true,
            placeholder: 'john@example.com',
          },
          {
            id: 'q3',
            type: 'select',
            label: 'T-Shirt Size',
            required: true,
            options: ['XS', 'S', 'M', 'L', 'XL', 'XXL'],
          },
          {
            id: 'q4',
            type: 'checkbox',
            label: 'Which sessions are you interested in?',
            required: false,
            options: [
              'AI & Machine Learning',
              'Web Development',
              'Cloud Computing',
              'DevOps',
              'Security',
            ],
          },
          {
            id: 'q5',
            type: 'textarea',
            label: 'Dietary Restrictions',
            required: false,
            placeholder: 'Vegetarian, vegan, allergies, etc.',
          },
        ],
      },
    },
  })

  console.log('✅ Created form:', eventRegistration.title)

  // Seed Form 3: Product Quiz
  const productQuiz = await prisma.form.upsert({
    where: { id: 'form-product-quiz' },
    update: {},
    create: {
      id: 'form-product-quiz',
      publicId: 'product-knowledge-quiz',
      ownerId: user.id,
      title: 'Product Knowledge Quiz',
      description: 'Test your knowledge about our products',
      status: 'DRAFT',
      configJson: {
        questions: [
          {
            id: 'q1',
            type: 'radio',
            label: 'Which year was our company founded?',
            required: true,
            options: ['2018', '2019', '2020', '2021'],
          },
          {
            id: 'q2',
            type: 'radio',
            label: 'How many products do we currently offer?',
            required: true,
            options: ['5-10', '10-20', '20-30', '30+'],
          },
          {
            id: 'q3',
            type: 'number',
            label: 'How many employees does our company have?',
            required: false,
            placeholder: 'Enter a number',
          },
        ],
      },
    },
  })

  console.log('✅ Created form:', productQuiz.title)

  // Seed responses for Customer Feedback form
  const responses = [
    {
      formId: customerFeedback.id,
      answersJson: [
        { questionId: 'q1', value: 5 },
        { questionId: 'q2', value: 'Very likely' },
        { questionId: 'q3', value: ['Form Builder', 'Analytics'] },
        { questionId: 'q4', value: 'Love the analytics dashboard! Would be great to export data.' },
        { questionId: 'q5', value: 'happy.customer@example.com' },
      ],
      metaJson: {
        userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)',
        referer: 'https://example.com',
      },
    },
    {
      formId: customerFeedback.id,
      answersJson: [
        { questionId: 'q1', value: 4 },
        { questionId: 'q2', value: 'Likely' },
        { questionId: 'q3', value: ['Form Builder', 'Public Forms'] },
        { questionId: 'q4', value: 'Great tool! More templates would be helpful.' },
      ],
      metaJson: {
        userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)',
      },
    },
    {
      formId: customerFeedback.id,
      answersJson: [
        { questionId: 'q1', value: 5 },
        { questionId: 'q2', value: 'Very likely' },
        { questionId: 'q3', value: ['Analytics', 'Email Notifications'] },
        { questionId: 'q4', value: 'Perfect for our needs. Keep up the good work!' },
      ],
      metaJson: {
        userAgent: 'Mozilla/5.0 (X11; Linux x86_64)',
      },
    },
    {
      formId: customerFeedback.id,
      answersJson: [
        { questionId: 'q1', value: 3 },
        { questionId: 'q2', value: 'Neutral' },
        { questionId: 'q3', value: ['Form Builder'] },
        { questionId: 'q4', value: 'The UI could be more intuitive.' },
      ],
      metaJson: {
        userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 15_0 like Mac OS X)',
      },
    },
    {
      formId: customerFeedback.id,
      answersJson: [
        { questionId: 'q1', value: 4 },
        { questionId: 'q2', value: 'Likely' },
        { questionId: 'q3', value: ['Form Builder', 'Analytics', 'Public Forms'] },
        { questionId: 'q4', value: 'Would love to see conditional logic for questions.' },
        { questionId: 'q5', value: 'feedback@company.com' },
      ],
      metaJson: {
        userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)',
      },
    },
  ]

  for (const responseData of responses) {
    await prisma.response.create({ data: responseData })
  }

  console.log(`✅ Created ${responses.length} responses for Customer Feedback form`)

  // Seed responses for Event Registration form
  const eventResponses = [
    {
      formId: eventRegistration.id,
      answersJson: [
        { questionId: 'q1', value: 'Alice Johnson' },
        { questionId: 'q2', value: 'alice@techcorp.com' },
        { questionId: 'q3', value: 'M' },
        { questionId: 'q4', value: ['AI & Machine Learning', 'Web Development'] },
        { questionId: 'q5', value: 'Vegetarian' },
      ],
      metaJson: {
        userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)',
      },
    },
    {
      formId: eventRegistration.id,
      answersJson: [
        { questionId: 'q1', value: 'Bob Smith' },
        { questionId: 'q2', value: 'bob@startup.io' },
        { questionId: 'q3', value: 'L' },
        { questionId: 'q4', value: ['Cloud Computing', 'DevOps', 'Security'] },
      ],
      metaJson: {
        userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)',
      },
    },
    {
      formId: eventRegistration.id,
      answersJson: [
        { questionId: 'q1', value: 'Carol White' },
        { questionId: 'q2', value: 'carol@enterprise.com' },
        { questionId: 'q3', value: 'S' },
        { questionId: 'q4', value: ['Security', 'AI & Machine Learning'] },
        { questionId: 'q5', value: 'Gluten-free' },
      ],
      metaJson: {
        userAgent: 'Mozilla/5.0 (X11; Linux x86_64)',
      },
    },
  ]

  for (const responseData of eventResponses) {
    await prisma.response.create({ data: responseData })
  }

  console.log(`✅ Created ${eventResponses.length} responses for Event Registration form`)

  console.log('🎉 Database seeded successfully!')
  console.log('\n📊 Summary:')
  console.log(`- Users: 1`)
  console.log(`- Forms: 3 (2 published, 1 draft)`)
  console.log(`- Responses: ${responses.length + eventResponses.length}`)
  console.log('\n🔗 Try these public forms:')
  console.log(`- http://localhost:3000/f/customer-feedback-2024`)
  console.log(`- http://localhost:3000/f/tech-conference-2024`)
}

main()
  .catch((e) => {
    console.error('❌ Error seeding database:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
