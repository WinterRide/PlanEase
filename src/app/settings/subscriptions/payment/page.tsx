"use client";

import BackArrow from "@/components/BackArrow";
import { DefaultModal } from "@/components/MesasgeModal";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { plans } from "@/lib/plans";
import { Plan } from "@/types/plan";
import { User } from "@/types/user";
import {
  ArrowLeft,
  CreditCardIcon,
  DollarSignIcon,
  QrCodeIcon,
  WalletCardsIcon,
} from "lucide-react";
import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";

export default function page() {
  const router = useRouter();
  const params = useSearchParams();

  function capitalize(str: string) {
    return str.charAt(0).toUpperCase() + str.slice(1);
  }

  const formatPrice = (price: number) => {
    if (price === 0) return "Free";
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
    }).format(price);
  };

  const plan = useMemo(() => {
    return plans.find(
      (plan) => plan.name.toLowerCase() === params.get("plan")?.toLowerCase()
    );
  }, [params.get("plan")]);

  const [user, setUser] = useState<User>();

  // ! firebase get disini
  async function getUser() {
    const user: User = {
      id: "1",
      name: "John Doe",
      email: "mail@example.com",
      plan: plans[0],
    };

    setUser(user);
  }

  useEffect(() => {
    getUser();
  }, []);

  const methods = [
    {
      name: "Credit Card",
      icon: <CreditCardIcon className="mb-3 h-6 w-6" />,
      value: "card",
    },
    {
      name: "Digital Wallet",
      icon: <WalletCardsIcon className="mb-3 h-6 w-6" />,
      value: "wallet",
    },
    {
      name: "QRIS",
      icon: <QrCodeIcon className="mb-3 h-6 w-6" />,
      value: "qris",
    },
  ];
  const [paymentMethod, setPaymentMethod] = useState<
    "card" | "wallet" | "qris"
  >("card");

  return (
    <div className="outer-layout">
      <div className="inner-layout">
        <BackArrow fallback="/settings" />
        <div className="grid md:grid-cols-2 gap-8">
          <div className="flex flex-col gap-4 w-full">
            <h2 className="text-xl font-semibold">Payment Summary</h2>
            <div className="border flex flex-col gap-6 p-4 rounded-lg">
              <SummaryText title="Name" value={user?.name ?? "-"} />
              <SummaryText title="Email" value={user?.email ?? "-"} />
              <hr />
              <SummaryText title="Chosen plan" value={plan?.name ?? "-"} />
              <SummaryText
                title="Subscription type"
                value={capitalize(plan?.type ?? "")}
              />
              <SummaryText
                title="Monthly price"
                value={formatPrice(plan?.monthlyPrice ?? 0)}
              />
              <hr />
              <SummaryText
                title="Total"
                value={formatPrice(
                  (plan?.monthlyPrice ?? 0) * (plan?.type === "yearly" ? 12 : 1)
                )}
              />
            </div>
          </div>
          <div className="flex flex-col gap-4 w-full">
            <h2 className="text-xl font-semibold">Payment Method</h2>
            <div className="border flex flex-col gap-6 p-4 rounded-lg">
              <RadioGroup
                defaultValue="card"
                className="grid grid-cols-3 gap-4"
                value={paymentMethod}
                onValueChange={(value) => setPaymentMethod(value as any)}
              >
                {methods.map((method) => (
                  <div key={method.value}>
                    <RadioGroupItem
                      value={method.value}
                      id={method.value}
                      className="peer sr-only"
                    />
                    <Label
                      htmlFor={method.value}
                      className="flex h-full flex-col text-center items-center justify-start rounded-md border-2 hover:bg-secondary/25 p-4 peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary peer-data-[state=checked]:bg-secondary/25 [&:has([data-state=checked])]:bg-secondary/25"
                    >
                      {method.icon}
                      {method.name}
                    </Label>
                  </div>
                ))}
              </RadioGroup>
              {user && plan && paymentMethod === "card" ? (
                <CardMethod user={user} plan={plan} />
              ) : user && plan && paymentMethod === "wallet" ? (
                <WalletMethod user={user} plan={plan} />
              ) : (
                user && plan && <QRISMethod user={user} plan={plan} />
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function CardMethod({ user, plan }: { user: User; plan: Plan }) {
  const [cardNumber, setCardNumber] = useState<string>("");
  const [expMonth, setExpMonth] = useState<string>("");
  const [expYear, setExpYear] = useState<string>("");
  const [cvv, setCvv] = useState<string>("");
  const [isSuccessModalOpen, setIsSuccessModalOpen] = useState(false)

  const currentYear = new Date().getFullYear();
  const years = Array.from({ length: 10 }, (_, i) => currentYear + i);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    // ! Submit payment logic
    console.log({
      user,
      plan,
      cardNumber,
      expMonth,
      expYear,
      cvv,
    });
  }

  return (
    <form className="flex flex-col gap-4" onSubmit={onSubmit}>
      <DefaultModal isOpen={isSuccessModalOpen} className="max-w-lg bg-[var(--primary-background)]" onClose={()=>{setIsSuccessModalOpen(false)}}>
        <span className="text-2xl">Payment success</span>
        <Button onClick={()=>{setIsSuccessModalOpen(false)}} className="mt-5">
          Close
        </Button>
      </DefaultModal>
      <div className="flex flex-col gap-2">
        <Label htmlFor="cardNumber">Card Number</Label>
        <Input
          id="cardNumber"
          placeholder="0000 0000 0000 0000"
          className="text-lg"
          onChange={(v) => {
            setCardNumber(v.currentTarget.value);
          }}
        />
      </div>
      <div className="flex max-md:flex-col gap-4">
        <div className="flex flex-col gap-2">
          <Label>Expiration</Label>
          <div className="flex gap-4">
            <Select
              onValueChange={(v) => {
                setExpMonth(v as string);
              }}
            >
              <SelectTrigger className="w-full md:w-[90px]">
                <SelectValue placeholder="MM" />
              </SelectTrigger>
              <SelectContent>
                {Array.from({ length: 12 }, (_, i) => i + 1).map((month) => (
                  <SelectItem
                    key={month}
                    value={month.toString().padStart(2, "0")}
                  >
                    {month.toString().padStart(2, "0")}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select
              onValueChange={(v) => {
                setExpYear(v as string);
              }}
            >
              <SelectTrigger className="w-full md:w-[90px]">
                <SelectValue placeholder="YY" />
              </SelectTrigger>
              <SelectContent>
                {years.map((year) => (
                  <SelectItem key={year} value={year.toString().slice(-2)}>
                    {year.toString().slice(-2)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="cvv">CVV</Label>
          <Input
            id="cvv"
            placeholder="123"
            className="text-lg"
            onChange={(v) => {
              setCvv(v.currentTarget.value);
            }}
          />
        </div>
      </div>
      <Button className="w-full text-base" type="submit" onClick={()=>{setIsSuccessModalOpen(true)}}>
        Pay
      </Button>
    </form>
  );
}

function WalletMethod({ user, plan }: { user: User; plan: Plan }) {
  const providers = [
    {
      name: "GoPay",
      value: "gopay",
      icon: (
        <Image src="/payments/gopay.svg" width={24} height={24} alt="gopay" />
      ),
    },
    {
      name: "OVO",
      value: "ovo",
      icon: <Image src="/payments/ovo.svg" width={24} height={24} alt="ovo" />,
    },
    {
      name: "DANA",
      value: "dana",
      icon: (
        <Image src="/payments/dana.svg" width={24} height={24} alt="dana" />
      ),
    },
    {
      name: "ShopeePay",
      value: "shopeepay",
      icon: (
        <Image
          src="/payments/shopee.svg"
          width={24}
          height={24}
          alt="shopeepay"
        />
      ),
    },
  ];
  const [provider, setProvider] = useState<
    "gopay" | "ovo" | "dana" | "shopeepay"
  >("gopay");

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    // ! Submit payment logic
    console.log({
      user,
      plan,
      provider,
    });
  }

  return (
    <form className="flex flex-col gap-6" onSubmit={onSubmit}>
      <RadioGroup
        defaultValue="gopay"
        className="gap-4 grid md:grid-cols-2"
        value={provider}
        onValueChange={(value) => setProvider(value as any)}
      >
        {providers.map((provider) => (
          <div key={provider.value}>
            <RadioGroupItem
              value={provider.value}
              id={provider.value}
              className="peer sr-only"
            />
            <Label
              htmlFor={provider.value}
              className="flex gap-2 w-full items-center justify-start rounded-md border-2 hover:bg-secondary/25 p-4 px-2 peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary peer-data-[state=checked]:bg-secondary/25 [&:has([data-state=checked])]:bg-secondary/25"
            >
              {provider.icon}
              {provider.name}
            </Label>
          </div>
        ))}
      </RadioGroup>
      <Button className="w-full text-base" type="submit">
        Pay
      </Button>
    </form>
  );
}

function QRISMethod({ user, plan }: { user: User; plan: Plan }) {
  return <div>Unavailable at the moment</div>;
}

function SummaryText({ title, value }: { title: string; value: string }) {
  return (
    <div className="flex items-center justify-between">
      <h3 className="text-muted">{title}</h3>
      <span className="font-semibold">{value}</span>
    </div>
  );
}
