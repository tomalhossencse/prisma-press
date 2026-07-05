import Stripe from "stripe";
import { SubscriptionStatus } from "../../../generated/prisma/enums";
import { prisma } from "../../lib/prisma";
import { stripe } from "../../lib/stripe";

export function getPeriodEnd(stripeSubscription: Stripe.Subscription) {
    const currentPeriodEndMs =
        stripeSubscription.items.data[0]?.current_period_end!;
    const currentPeriodEnd = new Date(currentPeriodEndMs * 1000);
    return currentPeriodEnd;
}

export async function handleCheckoutCompleted(
    session: Stripe.Checkout.Session,
) {
    const userId = session.metadata?.userId;
    const stripeCustomerId = session.customer as string;
    const stripeSubscriptionId = session.subscription as string;

    if (!userId || !stripeCustomerId || !stripeCustomerId) {
        console.log("Webhook failed");
        return;
    }

    const stripeSubscription =
        await stripe.subscriptions.retrieve(stripeSubscriptionId);

    const currentPeriodEnd = getPeriodEnd(stripeSubscription);

    await prisma.subscription.upsert({
        where: {
            userId,
        },
        create: {
            userId,
            stripeCustomerId,
            stripeSubscriptionId,
            currentPeriodEnd,
        },
        update: {
            stripeCustomerId,
            stripeSubscriptionId,
            currentPeriodEnd,
        },
    });
}

export async function handleChangeSubscription(
    stripeSubscription: Stripe.Subscription,
) {
    const stripeSubscriptionId = stripeSubscription.id as string;
    const status =
        stripeSubscription.status === "active" ||
        stripeSubscription.status === "trialing"
            ? SubscriptionStatus.ACTIVE
            : stripeSubscription.status === "canceled"
              ? SubscriptionStatus.CANCELED
              : SubscriptionStatus.EXPIRED;

    const currentPeriodEnd = getPeriodEnd(stripeSubscription);

    const isSubscriptionExist = await prisma.subscription.findUnique({
        where: {
            stripeSubscriptionId,
        },
    });

    if (!isSubscriptionExist) {
        console.log(
            `webhook : No subscription found for  subscription id : ${stripeSubscriptionId}`,
        );
        return;
    }

    await prisma.subscription.update({
        where: {
            stripeSubscriptionId,
        },
        data: {
            status,
            currentPeriodEnd,
        },
    });
}
