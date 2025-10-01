import { assert, describe, it } from 'poku'
import paymentsServiceFactory from '../../src/services/paymentsService.js'

describe('PaymentsService', () => {
	const mockClient = {
		query: async () => {},
		release: () => {}
	}

	const mockPool = {
		connect: async () => mockClient
	}

	describe('createPayment', () => {
		it('should return only payment ID and status', async () => {
			const mockPayment = {
				id: 42,
				status: 'pending',
				amount_cents: 10000,
				currency: 'BRL',
				idempotency_key: 'test-key',
				created_at: '2024-01-01',
				updated_at: '2024-01-01'
			}

			const mockPayments = {
				insertOrTouch: async () => mockPayment
			}
			const mockJobs = {
				enqueue: async () => {}
			}

			const service = paymentsServiceFactory({ pool: mockPool, Payments: mockPayments, Jobs: mockJobs })

			const result = await service.createPayment(10000, 'BRL', 'test-key')

			assert.strictEqual(typeof result, 'object', 'Should return an object')
			assert.strictEqual(Object.keys(result).length, 2, 'Should return exactly 2 fields')
			assert.strictEqual(result.id, 42, 'Should return payment ID')
			assert.strictEqual(result.status, 'pending', 'Should return payment status')
			assert.strictEqual(result.created_at, undefined, 'Should not return created_at')
			assert.strictEqual(result.amount_cents, undefined, 'Should not return amount_cents')
		})

		it('should pass correct parameters to repositories', async () => {
			let insertParams = null
			let enqueueParams = null
			const mockPayment = { id: 123, status: 'pending' }
			
			const mockPayments = {
				insertOrTouch: async (amount, currency, idemKey) => {
					insertParams = { amount, currency, idemKey }
					return mockPayment
				}
			}
			const mockJobs = {
				enqueue: async (paymentId) => {
					enqueueParams = { paymentId }
				}
			}

			const service = paymentsServiceFactory({ pool: mockPool, Payments: mockPayments, Jobs: mockJobs })

			await service.createPayment(15000, 'USD', 'my-key')

			assert.deepStrictEqual(insertParams, {
				amount: 15000,
				currency: 'USD',
				idemKey: 'my-key'
			}, 'Should pass correct parameters to payment repository')

			assert.deepStrictEqual(enqueueParams, {
				paymentId: 123
			}, 'Should pass payment ID to job repository')
		})

        it('should pass correct ID to repository', async () => {
            let capturedId = null
            const mockPayments = {
                getById: async (id) => {
                    capturedId = id
                    return { id: 123, status: 'pending' }
                }
            }
            const mockJobs = {
                enqueue: async () => {}
            }
            const service = paymentsServiceFactory({ pool: mockPool, Payments: mockPayments, Jobs: mockJobs })
            await service.getPayment(123)

            assert.strictEqual(capturedId, 123)
        })
	})

	describe('getPayment', () => {
		it('should return payment', async () => {
			const mockPayment = { id: 123, status: 'pending' }
		})
	})
})