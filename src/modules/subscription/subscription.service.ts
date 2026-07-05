import config from "../../config";
import { prisma } from "../../lib/prisma";
import { stripe } from "../../lib/stripe";
import {
    handleChangeSubscription,
    handleCheckoutCompleted,
} from "./subscription.utils";

class Subscription {
    async createCheckoutSession(userId: string) {
        const transactionResult = await prisma.$transaction(async (tx) => {
            const user = await tx.user.findUniqueOrThrow({
                where: {
                    id: userId,
                },
                include: {
                    subscription: true,
                },
            });

            // old subscriber
            let stripeCustomerId = user.subscription?.stripeCustomerId;
            // new subscriber
            if (!stripeCustomerId) {
                const customer = await stripe.customers.create({
                    email: user.email,
                    name: user.name,
                    metadata: {
                        userId: user.id,
                    },
                });
                stripeCustomerId = customer.id;
            }

            const session = await stripe.checkout.sessions.create({
                line_items: [
                    {
                        price: config.stripe_price_id,
                        quantity: 1,
                    },
                ],
                mode: "subscription",
                customer: stripeCustomerId,
                payment_method_types: ["card"],
                success_url: `${config.app_url}/premium?success=true`,
                cancel_url: `${config.app_url}/payment?success=false`,
                metadata: {
                    userId: user.id,
                },
            });

            return session.url;
        });

        return {
            paymentUrl: transactionResult,
        };
    }

    async handleWebhook(payload: Buffer, signature: string) {
        const endpointSecret = config.stripe_webhook_secret;
        const event = stripe.webhooks.constructEvent(
            payload,
            signature,
            endpointSecret,
        );

        // Handle the event
        switch (event.type) {
            case "checkout.session.completed":
                const session = event.data.object;
                await handleCheckoutCompleted(session);

                break;
            case "customer.subscription.updated":
                const paymentMethod = event.data.object;
                await handleChangeSubscription(paymentMethod);
                // Then define and call a method to handle the successful attachment of a PaymentMethod.
                // handlePaymentMethodAttached(paymentMethod);

                // command for cancel subscription :  stripe subscriptions cancel sub_1TozDcEGZ8SmVMp5I3p5UbfU
                break;

            case "customer.subscription.deleted":
                const updatedSession = event.data.object;
                await handleChangeSubscription(updatedSession);
                break;
            default:
                // Unexpected event type
                console.log(
                    `No event matched. Unhandled event type ${event.type}.`,
                );
                break;
        }
    }

    async getSubscriptionStatus(userId: string) {
        const isSubscriptionExist = await prisma.subscription.findUniqueOrThrow(
            {
                where: {
                    userId,
                },
            },
        );

        const isActive =
            isSubscriptionExist.status === "ACTIVE" &&
            isSubscriptionExist.currentPeriodEnd &&
            new Date(isSubscriptionExist.currentPeriodEnd) > new Date();

        return {
            status: isSubscriptionExist.status,
            isSubscribed: isActive,
            currentPeriodEnd: isSubscriptionExist.currentPeriodEnd,
        };
    }
}

export default new Subscription();
