---
type: literature-fulltext
title: "Project No.5 Convolutional Code W-CDMA Forward link CC(561,753) 1. Introduction"
zotero_key: "QIGGUDN2"
pdf_key: "WKD93W3F"
doi: ""
collection: "USDY"
note_path: "精读笔记/USDY/Project No.5 Convolutional Code W-CDMA Forward link CC(561,753) 1. Introduction.md"
fulltext_path: "全文/USDY/QIGGUDN2.md"
zotero_item: "zotero://select/library/items/QIGGUDN2"
zotero_pdf: "zotero://open-pdf/library/items/WKD93W3F"
source_type: mineru
page_mapping: unknown
---
# ELEC5507 PROJECT REPORT

LU JIN 470188680

# MENGLEI CHEN 460170002

## Project No.5 Convolutional Code W-CDMA Forward link CC(561,753)

## 1. Introduction

In this project, the group focused on designing encoder and decoder of forward link convolutional code and plotting the graphs of BER versus SNR in AWGN channel and BER versus p in BSC channel in Matlab. The code is CC(561,753) with rate ½. The standards is ETSI TS 125 222 V7.1.0 (2006-09) / 3GPP TS 25.222 version 7.1.0 Release 7 which is the 3G cellular standards.

## 2.Theoretical background

## 2.1 Convolutional Code

Convolutional code is a kind of error-correcting code introduced by Peter Elias in 1955. They are widely used in digital video, radio, mobile and satellite communication. Convolutional codes are specified by (n,k,m) which n is the length of code bits output, k is the message bits input and m is the number of encoders. The encoder of convolutional codes is a finite state machine and can be expressed in finite state diagram and trellis diagram. The group can use the trellis diagram to find the sequences with minimum hamming/Euclidean distance.

the state diagram and trellis diagram of an example convolutional code (2,1,3) as following,

Table 4: State Table
<table><tr><td rowspan=1 colspan=1>Input</td><td rowspan=1 colspan=1>Present stateState</td><td rowspan=1 colspan=1>Next state</td><td rowspan=1 colspan=1>Output</td></tr><tr><td rowspan=1 colspan=1>0</td><td rowspan=1 colspan=1>00</td><td rowspan=1 colspan=1>00</td><td rowspan=1 colspan=1>00</td></tr><tr><td rowspan=1 colspan=1>1</td><td rowspan=1 colspan=1>00</td><td rowspan=1 colspan=1>01</td><td rowspan=1 colspan=1>11</td></tr><tr><td rowspan=1 colspan=1>0</td><td rowspan=1 colspan=1>01</td><td rowspan=1 colspan=1>10</td><td rowspan=1 colspan=1>11</td></tr><tr><td rowspan=1 colspan=1>1</td><td rowspan=1 colspan=1>01</td><td rowspan=1 colspan=1>11</td><td rowspan=1 colspan=1>00</td></tr><tr><td rowspan=1 colspan=1>0</td><td rowspan=1 colspan=1>10</td><td rowspan=1 colspan=1>00</td><td rowspan=1 colspan=1>10</td></tr><tr><td rowspan=1 colspan=1>1</td><td rowspan=1 colspan=1>10</td><td rowspan=1 colspan=1>01</td><td rowspan=1 colspan=1>01</td></tr><tr><td rowspan=1 colspan=1>0</td><td rowspan=1 colspan=1>11</td><td rowspan=1 colspan=1>10</td><td rowspan=1 colspan=1>01</td></tr><tr><td rowspan=1 colspan=1>1</td><td rowspan=1 colspan=1>11</td><td rowspan=1 colspan=1>11</td><td rowspan=1 colspan=1>10</td></tr></table>

Figure2.1

![](images/QIGGUDN2/8623f9f26d2427e6d212b2c6656d2098e53d95bda6b2126d12ce354e8a06d5d5.jpg)  
Figure2.2

In addition, Maximum Likelihood decoding is the main method for decoding of convolutional codes. Viterbi algorithm is used to find the states of convolutional codes based on the minimum Euclidean distance.

The parameters and diagram for the encoder of this project are illustrated below:

Convolutional codes with constraint length 9 and coding rates 1/3 and 1/2 are defined

The configuration of the convolutional coder is presented in figure 2.

Output from the rate 1/3 convolutional coder shall be done in the order output 0, output 1, output 2, output 0, output 1, output 2, output $0 , \ldots$ output 2. Output from the rate 1/2 convolutional coder shall be done in the order output 0, output 1, output 0, output 1, output $0 , . . . ,$ output 1.

8 tail bits with binary value 0 shall be added to the end of the code block before encoding.

The initial value of the shift register of the coder shall be "all $0 "$ when starting to encode the input bits

![](images/QIGGUDN2/d03f5312decf2345cbb0e85e805c6d5c492ba613b639fb2e2015190da566af0f.jpg)  
(a) Rate 1/2 convolutional coder

## 2.2 W-CDMA(Wideband code-devision Multiple Acess)

W-CDMA (Wideband Code-Division Multiple Access), an ITU standard derived from Code-Division Multiple Access (CDMA), is officially known as IMT-2000 direct spread. W-CDMA is a third-generation (3G) mobile wireless technology that promises much higher data speeds to mobile and portable wireless devices than commonly offered in today's market.

## 2.3 AWGN and BSC channel

Additive White Gaussian Noise (AWGN) is common to every communication channels, which is the statistically random radio noise characterized by a wide frequency range with regards to a signal in the communications channel.

Binary Symmetric Channel (BSC) is a common communications channel model used in coding theory and information theory. In this model, a transmitter wishes to send a bit (1 or 0), and the receiver receives a bit. It is assumed that the bit is usually transmitted correctly, but that it will be "flipped" with a small probability.

![](images/QIGGUDN2/dae812b7916f3f4ddaa73bd1f2e3e0a505ca6cff6aa6491794756d7a714d4645.jpg)  
Figure2.3

## 2.4 Formula

In this project, it is going to calculate the BER and design the encoder and decoder for the forward link convolutional code.

The rate-1/2 convolutional code has generator polynomials as following: $\mathsf { R } \mathsf { = } 1 / 2$

$$
g _ { 0 } ( D ) = 1 + D ^ { 2 } + D ^ { 3 } + D ^ { 4 } + D ^ { 8 }
$$

$$
g _ { 1 } ( D ) = 1 + D + D ^ { 2 } + D ^ { 3 } + D ^ { 5 } + D ^ { 7 } + D ^ { 8 }
$$

$$
\scriptstyle \mathsf { m } = 8 , \mathsf { n } = 2 , \mathsf { k } = 1 , \mathsf { K } = \mathsf { m } + 1 = 9
$$

The transfer function of the rate-1/2 code has been found in the literature as

$$
A ( X ) = 1 1 X ^ { 1 2 } + 5 0 X ^ { 1 4 } + 2 8 6 X ^ { 1 6 } + \cdots
$$

$$
 { \frac { { \hat { \sigma } } A ( W , X ) } { { \hat { \sigma } } W } } | _ { W = 1 } = 3 3 X ^ { 1 2 } + 2 8 1 X ^ { 1 4 } + 2 1 7 9 X ^ { 1 6 } { \textcircled { \cdots } } )
$$

Average Signal-to-Noise Ratio (SNR)

$$
\mathbf { S N R } = \frac { \mathbf { P _ { s } } } { \mathbf { P _ { n } } } \qquad = \left( \frac { \mathbf { A _ { s } } } { \mathbf { A _ { n } } } \right) ^ { 2 }
$$

$$
\mathrm { { S N R } ( d B ) = 1 0 { \cdot } l o g { \left( \frac { P _ { s } } { P _ { n } } \right) } } = 2 0 { \cdot } l o g { \left( \frac { \mathrm { A } _ { s } } { \mathrm { A } _ { n } } \right) }
$$

## 3.Calculation

1) AWGN Channel: Set the value of $E b / N o$ from 0 to 10 and use the transfer function to determine the value of BER. First, use the equation $\overline { { \lambda ) { = } \sqrt { 2 e ^ { - 0 . 5 \mathit { R E b } / N o } } } } \mathrm { | } _ { 0 }$ find the value for X, according to the method mentioned in lecture 9 slide, then substitute X in the transfer function and divide by k to obtain the BER for hard decision. Similarly, use the equation $X = e ^ { - R E b / N o }$ to obtain BER for soft decision. Plot the graph of BER versus as Eb/No following:

Soft-decison:

<table><tr><td rowspan=1 colspan=1>EbNo</td><td rowspan=1 colspan=1>2</td><td rowspan=1 colspan=1>4</td><td rowspan=1 colspan=1>6</td><td rowspan=1 colspan=1>8</td><td rowspan=1 colspan=1>10</td><td rowspan=3 colspan=1></td></tr><tr><td rowspan=1 colspan=1>E-0.5*0.5*NeP</td><td rowspan=1 colspan=1>0.37</td><td rowspan=1 colspan=1>0.14</td><td rowspan=1 colspan=1>0.05</td><td rowspan=1 colspan=1>0.02</td><td rowspan=1 colspan=1>0.007</td></tr><tr><td rowspan=1 colspan=1>BER</td><td rowspan=1 colspan=1>0.781</td><td rowspan=1 colspan=1>0.0824</td><td rowspan=1 colspan=1>0.0011</td><td rowspan=1 colspan=1>0.000071</td><td rowspan=1 colspan=1>0.000029</td></tr></table>

Hard-decision:

Figure3.1

![](images/QIGGUDN2/61850efebd778048b4dedf1828bd0fbf00650edada941175abf8e555dbd67ca1.jpg)

<table><tr><td rowspan=1 colspan=1></td><td rowspan=1 colspan=1>SNR $\frac { E b } { N o }$ </td><td rowspan=1 colspan=1>2</td><td rowspan=1 colspan=1>4</td><td rowspan=1 colspan=1>6</td><td rowspan=1 colspan=1>8</td><td rowspan=1 colspan=1>10</td></tr><tr><td rowspan=2 colspan=1>X</td><td rowspan=1 colspan=1> $\sqrt { 2 * e ^ { - 0 . 5 * 0 . 5 * \frac { E b } { N o } } }$ </td><td rowspan=1 colspan=1>1.1</td><td rowspan=1 colspan=1>0.86</td><td rowspan=1 colspan=1>0.67</td><td rowspan=1 colspan=1>0.52</td><td rowspan=1 colspan=1>0.41</td></tr><tr><td rowspan=1 colspan=1>BER</td><td rowspan=1 colspan=1>0.898</td><td rowspan=1 colspan=1>0.311</td><td rowspan=1 colspan=1>0.065</td><td rowspan=1 colspan=1>0.00073</td><td rowspan=1 colspan=1>0.00042</td></tr></table>

Figure3.2

BSC channel: Set the value of $p$ from 0 to 0.5 and use the transfer function to determine the value of BER. First calculate $X = 2 { \sqrt { p ( 1 - p ) } }$ and then substitute X in the transfer function and divide by k to obtain the BER for hard decision. Plot the graph of BER versus p as following.

<table><tr><td rowspan=1 colspan=1>p</td><td rowspan=1 colspan=1>0.025</td><td rowspan=1 colspan=1>0.05</td><td rowspan=1 colspan=1>0.1</td><td rowspan=1 colspan=1>0.15</td><td rowspan=1 colspan=1>0.2</td></tr><tr><td rowspan=1 colspan=1> $\left| 2 { \sqrt { p ( 1 - p ) } } \right.$ </td><td rowspan=1 colspan=1>0.31</td><td rowspan=1 colspan=1>0.44</td><td rowspan=1 colspan=1>0.6</td><td rowspan=1 colspan=1>0.71</td><td rowspan=1 colspan=1>0.8</td></tr><tr><td rowspan=1 colspan=1>BER</td><td rowspan=1 colspan=1> $8 . 4 * 1 0 ^ { - 8 }$ </td><td rowspan=1 colspan=1> $1 . 2 * 1 0 ^ { - 5 }$ </td><td rowspan=1 colspan=1>0.0012</td><td rowspan=1 colspan=1>0.016</td><td rowspan=1 colspan=1>0.1</td></tr></table>

Figure3.3

## 4.Design & Implementation

BSC Flow chart:

![](images/QIGGUDN2/952dcecc2e5f9d61fc7c35ab8f13b07d73e740512843869fe301709f6fa739a9.jpg)  
Figure4.1

The project includes two parts of codes, which are BSC and AWGN. The first part of BSC is the encode which includes the following steps and key variables that g1 and g2 represents generate sequences and key variables named P represent the possibility of error happens. In fact, the value of P should under 0.5, otherwise the system is unable to use because it is not a reliable one. It is going to generate a group of random numbers of 0 or 1 numbers as the input. Then, convolution the inputs to g1 and g2 to get C1 and C2 respectively. Because the form of C is that C = $[ \textsf { C } _ { 1 } ^ { 0 } \textsf { C } _ { 2 } ^ { 0 } \textsf { C } _ { 1 } ^ { 1 } \textsf { C } _ { 2 } ^ { 1 } \ldots ]$ , so combine C1 and C2 to get C by using a for loop. The next step of decode is going to use 10 values as the P values of the BSC channel. According to those values, it is easy to get the values inside the hard decision. However, because of the outline, it is a wise way to use the while loop, which can effectively reduce the effects of outline on data. In addition, in order to get the closest value to input, the use of Viterbi is necessary. Moreover, the number of different bits can be got by Using the closest value to compare with the value of input. Finally, calculate the Bit error rate (BRE) by using formula (total error/count number/bit number).

The structure of the code is including the following stages. Firstly, set 500 bits to be sent and two variables which are g1 and g2 respectively as well. Allocate s and set the previous inputs to an array of random 0,1 numbers. Then, initially make the last 8 bits to number 0 by using a for loop before the convolution of g1, input values, and g2, input values respectively. After finishing the convolution step, the next step includes getting the length of C1, initializing C with space 2\*length of C1, C with space 10, error with space 10, BER1 with space 10 and BER2 with space 10. The following two for loops are aiming to put C1, C2 to C and convert to binary. In addition, the last for loop which has a while loop to insert noise and calculate all errors in the Eb/N0 is trying to calculate the BER by using formula (total error/count number/bit number) after setting the possibility firstly.

AWGN flow chart:  
![](images/QIGGUDN2/625e22b901058ac094d07bbe90936abbe77686aab44648e9f0d49fa9fe1ab893.jpg)  
Figure4.2  
For the AWGN part, it is very similar that generate some random numbers of 0s and 1s as the input values and as for the key variables that g1 and g2 represent generate sequences and key variables named input represents codeword length as well. Also, C1 and C2 can be got by replacing the input values into g1 and g2. The C is a form of ${ \mathsf { C } } = [ \mathsf { C } _ { 1 } ^ { \phantom { 0 } } { } ^ { 0 } { \mathsf { C } } _ { 2 } ^ { \phantom { 0 } } { } ^ { 0 } { \mathsf { C } } _ { 1 } ^ { \phantom { 0 } } { } ^ { 1 } \mathsf { C } _ { 2 } ^ { \phantom { 0 } } { } ^ { 1 } . . . ]$ , which means that combing C1 and C2 by using a for loop can get the C. In order to decode, it is going to assume 10 values as the Eb/N0 of in the AWGN channel. Then, according to those values can get the values in the AWGN channel and decode those values by using soft decision and hard decision as well. Similarly, because of the outline, it is going to reduce the effects of outlines on data by using a while loop. Moreover, the use of Viterbi is trying to get the closest value to input before getting the number of all different bits by comparing the previous closest value with input. The last step is using (total error/count number/bit number) to get the BRE.

The coding structure is showing below. The first step is that set 500 bits as the input, set the value of g1 and g2, allocate space to s and set the input as an array of random 0,1 numbers before initializing last 8 bits to 0 by using a for loop. Similarly, it is going to initialize C with 2\*length of C1, C1 with space 10, error1,2,3 with space 10 and BER123 with space 10 as well after the convolution g1, g2 and getting the length of C1. Moreover, the next two for loop is going to put C1, C2 to C and convert to binary, which is following by the soft decision part, uncode part, and hard decision part. The soft decision part is going to set 9 points on the graphs and including a while loop of setting awgn noise into c, getting trellis date with g1 and g2, decode with soft decision and calculating all error in this Eb, N0 before getting the result of

BER by using (total error/count number/bit number). formula. As for the uncode part, it is trying to set AWGN noise into s and get a value between (-1,1). Besides, using for loop to calculate the all errors in this Eb/E0 is needed in this part to get the final value of BER. The last part is about hard decision that set AWGN noise into C and using the integer numbers for the loop because the hard decision only allows the integer numbers. It is following by getting trellis date with g1 and g2, decoding with hard decision and calculate all errors in this Eb/N0 before getting the BER by the formula of (total error/count number/bit number).

## 5.Analysis and Comments

Q4.Figure 5.1 shows the coding system in BSC channel. When Eb/N0 between 0 and 0.2, the value of BER increases dramatically. In conclusion, if and only if the value of Eb/N0 is extremely small, BSC channel will have good performance

![](images/QIGGUDN2/7bf9d3806080d8448a54e3ca9f1c35423f1812ed8aa9e6fce1fbe44c23bf0d97.jpg)  
Figure5.1  
\*Horizontal axis: Eb/N0 \*Longitudinal axis: BER

Q5.Figure 5.2 shows the uncoded and encoded of convolutional code system in AWGN channel. The green line represents the hard decision decoding, the red line represents the soft decision decoding and the blue line is uncoded. Before Eb/N0 equals to 3.8db, the performance of uncoded system is better than encoded system and when and after Eb/N0 equals to 5.5db, encoded system performs better than uncoded system. Soft decision decoding is always better than hard decision decoding from Eb/N0=2db. They are very close to each other at value BER=0.5.

In conclusion, the performance of encoded and uncoded convolutional code depends on the value of SNR(Eb/N0). If SNR is small, uncoded system is recommended, otherwise,it is going to use soft decision.

// red line: program line // blue line : calculation line

Soft decison Comparison  
![](images/QIGGUDN2/8df459dd07d7f788bffc2634e54d8d0647c3dc46ae7a047a41bd22fa13a3557f.jpg)  
Figure5.2  
\*Horizontal axis: Eb/N0 \*Longitudinal axis: BER  
Hard decision Comparison

![](images/QIGGUDN2/eed270a922955c955c648636a0c46409042b4765f71f8f37b54d4dfc434a5335.jpg)  
\*Horizontal axis: Possibility  
\*Longitudinal axis : BER

![](images/QIGGUDN2/e0cfd07bc42ab4836f6f0f63c8f62ba19cbbbef23e2090e86ef0608575a2b6a8.jpg)  
Figure5.4

BSC Channel Comparison // blue line: produce by program // brown line: produce by calculation

![](images/QIGGUDN2/9cd41347f67a4159caa1693ab642d1466696147417442c0b1cc6d9c35339a557.jpg)  
Figure5.2  
By observing the comparison above, it found that the overall shape of both hard and soft decision are very similar. However, there are several points are from calculation are far different from simulation results.

Q6. The estimated coding gains for hard and soft decision decoding in AWGN channel at $\mathsf { B E R } = 1 0 \AA ^ { - 5 }$ are 11 and 8.5 db. The formula which was used to calculate the hard decision coding gain is G=10log(Rdfree/2), G=4.77db. For soft decision, G=10log(Rdfree), G=7.78db. $7 . 7 8 – 4 . 7 7 = 3 . 0 1 \mathrm { d b }$ . The difference between the calculated value and estimated value are fairly close.

## 6. Conclusion

In conclusion, the group finished the encoder and decoder of the convolutional code successfully in Matlab. During the simulation, because of the randomization of noise, there have some outlines values. In order to solve this issue, it used a loop to reduce the effects of outlines.

Each group member contributed a lot of time and effort in this project. They shared their own ideas and finished the coding part and report together. Importantly, this project is a good opportunity for the group member to review contents of this course and help each member to have a deep understanding of encoder, decoder and error control coding process.

## 7.References

Bhaskar Nandy, Analysis of Convolutional Encoder System, Retrieved from https://inpressco.com/wp-content/uploads/2016/04/Paper36590-595.pdf

Margaret Rouse, W-CDMA (Wideband Code-Division Multiple Access), Retrieved from https://searchmobilecomputing.techtarget.com/definition/W-CDMA

SHU LIN/DANIEL J. COSTELLO, Jr, (1983). Error Control Coding Fundamentals and Applications.

European Telecommunications Standards Institute, (2016).Universal Mobile Telecommunications System (UMTS); Multiplexing and channel coding (TDD) (3GPP TS 25.222 version 7.1.0 Release 7).

https://www.etsi.org/deliver/etsi\_ts/125200\_125299/125222/07.01.00\_60/ts\_125222v070 100p.pdf
## 关联精读笔记

[[精读笔记/USDY/Project No.5 Convolutional Code W-CDMA Forward link CC(561,753) 1. Introduction]]

